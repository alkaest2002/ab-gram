// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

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

function ensureListening() {
  if (listening || typeof window === "undefined") return;
  window.addEventListener("keydown", onKeydown);
  listening = true;
}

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
 *   The injected markup. Watched so a regeneration gets the same counter-rotation.
 * @returns {{
 *   plotRotationStyle: import("vue").ComputedRef<Record<string, string>>,
 * }}
 */
export function usePlotRotation(containerRef, svgContent) {
  // Cumulative degrees. Keyboard steps only ever add or subtract, so the
  // transition keeps the direction of the key.
  const rotationDeg = ref(0);

  let unregister;

  // Safari resolves a CSS transform-origin on `<text>` against the viewport, so
  // a counter-rotation throws the glyphs out of their circles. An SVG
  // `rotate(angle cx cy)` is centered on the circle, which is the text's x/y.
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

  function syncRegistration() {
    unregister?.();
    unregister = undefined;

    const element = containerRef.value;
    if (!element) return;

    const entry = {
      element,
      rotate(degrees) {
        rotationDeg.value += degrees;
      },
    };
    plots.add(entry);
    ensureListening();
    unregister = () => {
      plots.delete(entry);
      stopListeningIfIdle();
    };
  }

  onMounted(syncRegistration);

  // The ref can be filled after setup if the plot mounts late.
  watch(containerRef, syncRegistration);

  watch(rotationDeg, keepLabelsUpright);
  if (svgContent) watch(svgContent, keepLabelsUpright, { flush: "post" });

  onBeforeUnmount(() => {
    unregister?.();
  });

  const plotRotationStyle = computed(() => ({
    "--sna-plot-rotation": `${rotationDeg.value}deg`,
  }));

  return { plotRotationStyle };
}
