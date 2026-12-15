// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { describe as describeElement, ElementInspector } from "../../src/inspector.js";

function rect(x: number, y: number, w: number, h: number): DOMRect {
  return new DOMRect(x, y, w, h);
}

describe("ElementInspector", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("labels an element with tag, id, classes, anchor key and size", () => {
    const el = document.createElement("section");
    el.id = "promo";
    el.className = "card wide";
    el.setAttribute("data-feedback-anchor", "promo-box");
    const text = describeElement(el, rect(0, 0, 320.4, 99.6))
      .map((s) => s.textContent)
      .join("");
    expect(text).toBe("section#promo.card.wide [promo-box]  320 × 100");
  });

  it("omits the parts an element does not have", () => {
    const el = document.createElement("p");
    const text = describeElement(el, rect(0, 0, 10, 20))
      .map((s) => s.textContent)
      .join("");
    expect(text).toBe("p  10 × 20");
  });

  it("is an ignored, non-interactive host that shows and hides", () => {
    const inspector = new ElementInspector();
    inspector.mount(document.body);
    const host = document.body.lastElementChild as HTMLElement;
    expect(host.getAttribute("data-siteping-ignore")).toBe("true");
    expect(host.style.pointerEvents).toBe("none");
    expect(host.style.display).toBe("none");

    const target = document.createElement("div");
    document.body.appendChild(target);
    inspector.show(target);
    expect(inspector.current).toBe(target);
    expect(host.style.display).toBe("block");

    target.remove();
    inspector.update();
    expect(host.style.display).toBe("none");

    inspector.hide();
    expect(inspector.current).toBeNull();
    inspector.destroy();
    expect(host.isConnected).toBe(false);
  });
});
