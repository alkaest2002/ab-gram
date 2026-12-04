// Copyright (c) 2026 Pierpaolo Calanna
// SPDX-License-Identifier: MIT

import { afterEach, describe, it, expect, vi } from "vite-plus/test";
import { createRenderer, defineComponent, nextTick, ref } from "vue";

import { usePlotRotation } from "@/composables/report/usePlotRotation";

// A minimal host renderer supplies a real component lifecycle without needing
// a browser DOM or an additional test dependency.
const renderer = createRenderer({
  patchProp: () => {},
  insert: (child, parent) => {
    child.parent = parent;
    parent.children.push(child);
  },
  remove: () => {},
  createElement: () => ({ children: [], parent: null }),
  createText: (text) => ({ text, parent: null }),
  createComment: (text) => ({ text, parent: null }),
  setText: (node, text) => {
    node.text = text;
  },
  setElementText: (node, text) => {
    node.text = text;
  },
  parentNode: (node) => node.parent,
  nextSibling: () => null,
});

const mountedApps = [];
const keydownListeners = [];

const windowStub = {
  innerWidth: 800,
  innerHeight: 600,
  addEventListener(type, handler) {
    if (type === "keydown") keydownListeners.push(handler);
  },
  removeEventListener(type, handler) {
    if (type !== "keydown") return;
    const index = keydownListeners.indexOf(handler);
    if (index !== -1) keydownListeners.splice(index, 1);
  },
};

afterEach(() => {
  for (const app of mountedApps.splice(0)) app.unmount();
  keydownListeners.splice(0);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/**
 * Mount the composable against a fake viewport.
 *
 * `rect` is the plot's position in the stubbed 800×600 window. Fully inside
 * that window, and tall enough, it is eligible for the arrow keys.
 *
 * @param {{ width?: number, height?: number, top?: number, left?: number }} [box]
 */
function setup({ width = 200, height = 400, top = 50, left = 40 } = {}) {
  vi.stubGlobal("window", windowStub);
  vi.stubGlobal("document", { querySelector: () => null });

  const container = ref({
    getBoundingClientRect: () => ({
      width,
      height,
      top,
      left,
      right: left + width,
      bottom: top + height,
    }),
  });
  let api;

  const app = renderer.createApp(
    defineComponent({
      setup() {
        api = usePlotRotation(container);
        return () => null;
      },
    }),
  );
  app.mount({ children: [] });
  mountedApps.push(app);

  return { api, container };
}

function press(key, { shiftKey = false, target = { closest: () => null } } = {}) {
  const event = {
    key,
    shiftKey,
    altKey: false,
    metaKey: false,
    ctrlKey: false,
    target,
    preventDefault: vi.fn(),
  };
  for (const listener of keydownListeners) listener(event);
  return event;
}

describe("usePlotRotation", () => {
  it("starts upright", () => {
    const { api } = setup();

    expect(api.plotRotationStyle.value).toEqual({
      "--sna-plot-rotation": "0deg",
    });
  });

  it("turns one degree with the arrow keys, clockwise to the right", () => {
    const { api } = setup();

    const right = press("ArrowRight");
    expect(right.preventDefault).toHaveBeenCalledOnce();
    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("1deg");

    press("ArrowLeft");
    press("ArrowLeft");
    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("-1deg");
  });

  it("steps by ten degrees when shift is held", () => {
    const { api } = setup();

    press("ArrowRight", { shiftKey: true });
    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("10deg");

    press("ArrowLeft", { shiftKey: true });
    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("0deg");
  });

  it("leaves the arrow keys alone when the plot is off screen", () => {
    const { api } = setup({ top: 900 });

    const event = press("ArrowRight");

    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("0deg");
  });

  it("does not steal arrows from inputs or an open dialog", () => {
    const { api } = setup();

    press("ArrowRight", { target: { closest: () => ({}) } });
    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("0deg");

    document.querySelector = () => ({});
    press("ArrowLeft");
    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("0deg");
  });

  it("rotates only the plot that is on screen when both pages are mounted", () => {
    const onScreen = setup();
    const offScreen = setup({ top: 1200 });

    press("ArrowRight");

    expect(onScreen.api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("1deg");
    expect(offScreen.api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("0deg");
  });

  it("counter-rotates each label around its own circle center", async () => {
    const labels = [
      { x: "40", y: "60", setAttribute: vi.fn() },
      { x: "80", y: "90", setAttribute: vi.fn() },
    ];
    const container = {
      getBoundingClientRect: () => ({
        width: 200,
        height: 400,
        top: 50,
        left: 40,
        right: 240,
        bottom: 450,
      }),
      querySelectorAll: () =>
        labels.map((label) => ({
          getAttribute: (name) => label[name],
          setAttribute: label.setAttribute,
        })),
    };

    vi.stubGlobal("window", windowStub);
    vi.stubGlobal("document", { querySelector: () => null });

    const containerRef = ref(container);
    let api;
    const app = renderer.createApp(
      defineComponent({
        setup() {
          api = usePlotRotation(containerRef);
          return () => null;
        },
      }),
    );
    app.mount({ children: [] });
    mountedApps.push(app);

    press("ArrowRight");
    await nextTick();

    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("1deg");
    expect(labels[0].setAttribute).toHaveBeenCalledWith("transform", "rotate(-1 40 60)");
    expect(labels[1].setAttribute).toHaveBeenCalledWith("transform", "rotate(-1 80 90)");
  });

  it("resets the angle when the plot is regenerated", async () => {
    vi.stubGlobal("window", windowStub);
    vi.stubGlobal("document", { querySelector: () => null });

    const svgContent = ref("<svg>old</svg>");
    const container = ref({
      getBoundingClientRect: () => ({
        width: 200,
        height: 400,
        top: 50,
        left: 40,
        right: 240,
        bottom: 450,
      }),
    });
    let api;
    const app = renderer.createApp(
      defineComponent({
        setup() {
          api = usePlotRotation(container, svgContent);
          return () => null;
        },
      }),
    );
    app.mount({ children: [] });
    mountedApps.push(app);

    press("ArrowRight", { shiftKey: true });
    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("10deg");

    svgContent.value = "<svg>regenerated</svg>";
    await nextTick();

    expect(api.plotRotationStyle.value["--sna-plot-rotation"]).toBe("0deg");
  });

  it("releases the key listener on unmount", () => {
    setup();

    expect(keydownListeners).toHaveLength(1);

    for (const app of mountedApps.splice(0)) app.unmount();

    expect(keydownListeners).toHaveLength(0);
  });
});
