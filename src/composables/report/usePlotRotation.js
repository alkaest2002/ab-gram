// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

/**
 * @file usePlotRotation — keyboard-driven, view-only rotation of an SNA plot.
 *
 * Scope: letting the user turn a plot with the arrow keys without touching the
 * generated SVG layout. Left rotates counter-clockwise, right clockwise, one
 * degree per press (ten with Shift). All mounted plots share one window
 * `keydown` listener and a registry; a key press rotates only the plot that is
 * sufficiently visible on screen (largest visible area above the visibility
 * threshold), so the two preference pages stay independent. The angle is
 * published as a `--sna-plot-rotation` CSS custom property (unbounded, so the
 * CSS transition never spins back through zero), node labels are
 * counter-rotated in SVG space to stay upright (a Safari `transform-origin`
 * workaround), and the angle resets when `svgContent` changes because a
 * regenerated layout invalidates the previous viewing angle. Typing targets,
 * modified keys, and open dialogs are left alone; the listener detaches when
 * the last plot unregisters.
 *
 * Out of scope: applying the rotation (the container's CSS consumes the custom
 * property and clips overflow), persisting the angle, touch/mouse rotation,
 * and any change to the underlying SVG coordinates.
 */

import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";

// ArrowLeft turns counter-clockwise, ArrowRight clockwise. Shift uses the
// larger step. Positive degrees are clockwise, matching CSS `rotate()`.
const STEP_DEGREES = 1;
const FAST_STEP_DEGREES = 10;

// A plot must occupy this fraction of the shorter of its own height and the
// viewport before arrows are captured. Below that, arrows keep scrolling.
const VISIBLE_HEIGHT_RATIO = 0.4;

// Both preference pages stay mounted, so a window listener would otherwise turn
// every plot. Instances register here and the key handler rotates only the one
// that is actually on screen.
const plots = new Set();
let listening = false;

/**
 * Visible slice of an element, or `null` when it does not meet the viewport.
 *
 * @param {HTMLElement} element
 * @returns {{ height: number, area: number, rect: DOMRect } | null}
 */
function visibleBox(element) {
  const rect = element.getBoundingClientRect();
  const width = Math.min(rect.right, window.innerWidth) - Math.max(rect.left, 0);
  const height = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
  if (width <= 0 || height <= 0) return null;
  return { height, area: width * height, rect };
}

/**
 * Area of the on-screen plot, or 0 when too little of it is visible to claim
 * the arrow keys.
 *
 * @param {HTMLElement} element
 * @returns {number}
 */
function eligibleArea(element) {
  const box = visibleBox(element);
  if (!box) return 0;

  const reference = Math.min(box.rect.height, window.innerHeight);
  if (box.height < reference * VISIBLE_HEIGHT_RATIO) return 0;
  return box.area;
}

/**
 * Whether the event comes from a control that already uses the arrow keys.
 *
 * @param {EventTarget | null} target
 * @returns {boolean}
 */
function isTypingTarget(target) {
  if (!target || typeof target.closest !== "function") return false;
  return Boolean(
    target.closest(
      "input, textarea, select, [contenteditable]:not([contenteditable='false']), [role='dialog']",
    ),
  );
}

/**
 * Turn the on-screen plot when an arrow key is pressed.
 *
 * Left turns counter-clockwise, right clockwise. Shift uses the ten-degree
 * step. Other modifiers, typing targets, and an open dialog are left alone, and
 * the event is ignored when no plot is visible enough to claim the keys.
 *
 * @param {KeyboardEvent} event - The window `keydown` event.
 * @returns {void}
 */
function onKeydown(event) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (isTypingTarget(event.target)) return;
  if (typeof document !== "undefined" && document.querySelector?.("[role='dialog']")) return;

  let winner = null;
  let winnerArea = 0;
  for (const plot of plots) {
    const area = eligibleArea(plot.element);
    if (area > winnerArea) {
      winner = plot;
      winnerArea = area;
    }
  }
  if (!winner) return;

  event.preventDefault();
  const step = event.shiftKey ? FAST_STEP_DEGREES : STEP_DEGREES;
  const direction = event.key === "ArrowRight" ? 1 : -1;
  winner.rotate(direction * step);
}

/**
 * Attach the shared window key listener, if it is not already attached.
 *
 * @returns {void}
 */
function ensureListening() {
  if (listening || typeof window === "undefined") return;
  window.addEventListener("keydown", onKeydown);
  listening = true;
}

/**
 * Detach the shared window key listener once no plot remains registered.
 *
 * @returns {void}
 */
function stopListeningIfIdle() {
  if (plots.size > 0 || !listening || typeof window === "undefined") return;
  window.removeEventListener("keydown", onKeydown);
  listening = false;
}

/**
 * View-only rotation for an SVG plot that fills a clipped container.
 *
 * Arrow keys turn the plot that is on screen: left counter-clockwise, right
 * clockwise, one degree at a time. Shift steps by ten degrees. The angle is
 * unbounded so the CSS transition never has to spin back through zero.
 *
 * The SVG keeps its size. Whatever turns outside the container is clipped by
 * `overflow: hidden`; this composable only publishes the angle.
 *
 * @param {import("vue").Ref<HTMLElement|null>} containerRef
 *   The clipped plot viewport, used to decide whether this plot is the one on
 *   screen.
 * @param {import("vue").Ref<string>} [svgContent]
 *   The injected markup. A new string is a regenerated layout, whose node
 *   positions make the previous angle meaningless, so the angle is reset.
 * @returns {{
 *   plotRotationStyle: import("vue").ComputedRef<Record<string, string>>,
 * }}
 */
export function usePlotRotation(containerRef, svgContent) {
  // Cumulative degrees. Keyboard steps only ever add or subtract, so the
  // transition keeps the direction of the key.
  const rotationDeg = ref(0);

  let unregister;

  /**
   * Counter-rotate each node label around its own circle center.
   *
   * Safari resolves a CSS `transform-origin` on `<text>` against the viewport,
   * which throws the glyphs out of their circles. An SVG `rotate(angle cx cy)`
   * is centered on the circle, and the text's `x`/`y` is that center.
   *
   * @returns {void}
   */
  function keepLabelsUpright() {
    const container = containerRef.value;
    if (typeof container?.querySelectorAll !== "function") return;

    const angle = -rotationDeg.value;
    for (const text of container.querySelectorAll("text[data-node]")) {
      const x = text.getAttribute("x");
      const y = text.getAttribute("y");
      if (x == null || y == null) continue;
      text.setAttribute("transform", `rotate(${angle} ${x} ${y})`);
    }
  }

  /**
   * Register this plot with the shared key handler, replacing any prior entry.
   *
   * Does nothing until the container ref is set. The registered `rotate` adds
   * degrees to this instance's angle, so the two preference pages stay
   * independent.
   *
   * @returns {void}
   */
  function syncRegistration() {
    unregister?.();
    unregister = undefined;

    const element = containerRef.value;
    if (!element) return;

    const entry = {
      element,
      /**
       * Add degrees to this plot's angle. Positive is clockwise.
       *
       * @param {number} degrees - Signed step, already including direction.
       * @returns {void}
       */
      rotate(degrees) {
        rotationDeg.value += degrees;
      },
    };
    plots.add(entry);
    ensureListening();
    /**
     * Drop this plot from the shared registry and release the key listener
     * when it was the last one.
     *
     * @returns {void}
     */
    unregister = () => {
      plots.delete(entry);
      stopListeningIfIdle();
    };
  }

  // Register the plot on mount and keep it synchronized with the container ref.
  onMounted(syncRegistration);

  // The ref can be filled after setup if the plot mounts late.
  watch(containerRef, syncRegistration);

  // Watch for changes to the rotation angle and keep labels upright.
  watch(rotationDeg, keepLabelsUpright);

  // A regenerated layout moves the nodes, so the previous viewing angle no
  // longer applies. The replacement markup has no counter-rotation, and at 0°
  // none is needed.
  if (svgContent) {
    watch(svgContent, () => {
      rotationDeg.value = 0;
    });
  }

  // Clean up the registration when the component is unmounted.
  onBeforeUnmount(() => unregister?.());

  const plotRotationStyle = computed(() => ({
    "--sna-plot-rotation": `${rotationDeg.value}deg`,
  }));

  return { plotRotationStyle };
}
