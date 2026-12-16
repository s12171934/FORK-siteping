// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { ElementInspector } from "../../src/inspector.js";

describe("ElementInspector", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("is an ignored, non-interactive host that shows and hides", () => {
    const inspector = new ElementInspector({ accent: "#0066ff" });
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
