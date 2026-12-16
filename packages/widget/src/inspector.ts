import { Z_INDEX_MAX } from "./constants.js";
import type { ThemeColors } from "./styles/theme.js";

/**
 * Element highlight drawn like the selection the comment popup opens on: one
 * rounded box in the accent color around the element's border box. No margin
 * or padding tint and no label, so hovering in annotation mode, `inspect()`
 * from a host, and the box the popup opens on all look the same.
 *
 * The box lives in a closed shadow root on a fixed, `pointer-events:none`
 * host, so the page's styles cannot reach it and it never takes a hit test.
 * The host carries `data-siteping-ignore`, which keeps it out of element
 * picking (`isWidgetChrome`).
 */
export class ElementInspector {
  private readonly host: HTMLElement;
  private readonly box: HTMLElement;
  private target: Element | null = null;

  /** `colors` is read on every update, so a theme change repaints the box. */
  constructor(private readonly colors: Pick<ThemeColors, "accent">) {
    this.host = document.createElement("div");
    this.host.setAttribute("data-siteping-ignore", "true");
    this.host.setAttribute("aria-hidden", "true");
    this.host.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:${Z_INDEX_MAX - 1};display:none;`;
    const root = this.host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = /* css */ `
      :host{all:initial}
      div{position:fixed;box-sizing:border-box;pointer-events:none;border-radius:12px}
    `;
    this.box = document.createElement("div");
    root.append(style, this.box);
  }

  /** Attach to `parent` (the annotator overlay, or `document.body`). */
  mount(parent: HTMLElement): void {
    if (this.host.parentNode !== parent) parent.appendChild(this.host);
  }

  /** The element highlighted now, or null. */
  get current(): Element | null {
    return this.target;
  }

  /** Highlight `target`, or hide when it is null. */
  show(target: Element | null): void {
    this.target = target;
    if (!target?.isConnected) {
      this.host.style.display = "none";
      return;
    }
    this.host.style.display = "block";
    this.update();
  }

  /** Re-measure the current target (after a scroll or a resize). */
  update(): void {
    const target = this.target;
    if (!target?.isConnected) {
      this.host.style.display = "none";
      return;
    }
    const r = target.getBoundingClientRect();
    const { accent } = this.colors;
    const s = this.box.style;
    s.left = `${r.left}px`;
    s.top = `${r.top}px`;
    s.width = `${Math.max(0, r.width)}px`;
    s.height = `${Math.max(0, r.height)}px`;
    s.border = `2px solid ${accent}`;
    s.background = `color-mix(in srgb, ${accent} 10%, transparent)`;
    s.boxShadow = `0 0 0 4px color-mix(in srgb, ${accent} 16%, transparent), 0 8px 24px rgba(0, 0, 0, 0.08)`;
  }

  hide(): void {
    this.show(null);
  }

  destroy(): void {
    this.target = null;
    this.host.remove();
  }
}
