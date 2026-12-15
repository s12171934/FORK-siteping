import { Z_INDEX_MAX } from "./constants.js";
import { SYSTEM_FONT } from "./styles/theme.js";

/**
 * Element highlight in the style of a browser's devtools element picker:
 * the margin, border-box and content boxes of one element, tinted, and a label
 * with its tag, id, classes, anchor key and size.
 *
 * Everything lives in a closed shadow root on a fixed, `pointer-events:none`
 * host, so the page's styles cannot reach it and it never takes a hit test.
 * The host carries `data-siteping-ignore`, which keeps it out of element
 * picking (`isWidgetChrome`) and screenshots.
 */
export class ElementInspector {
  private readonly host: HTMLElement;
  private readonly margin: HTMLElement;
  private readonly border: HTMLElement;
  private readonly content: HTMLElement;
  private readonly label: HTMLElement;
  private target: Element | null = null;

  constructor() {
    this.host = document.createElement("div");
    this.host.setAttribute("data-siteping-ignore", "true");
    this.host.setAttribute("aria-hidden", "true");
    this.host.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:${Z_INDEX_MAX - 1};display:none;`;
    const root = this.host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = /* css */ `
      :host{all:initial}
      div{position:fixed;box-sizing:border-box;pointer-events:none}
      .m{background:rgba(246,178,107,0.35)}
      .b{background:rgba(147,196,125,0.4);outline:1px solid rgba(17,107,209,0.9)}
      .c{background:rgba(111,168,220,0.55)}
      .l{
        max-width:min(420px,calc(100vw - 8px));padding:3px 7px;border-radius:4px;
        background:#1f2329;color:#e8eaed;font:11px/1.4 ${SYSTEM_FONT};
        white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
        box-shadow:0 2px 8px rgba(0,0,0,0.3)
      }
      .t{color:#c58af9}.i{color:#f9ab00}.k{color:#81c995}.s{color:#9aa0a6}
    `;
    this.margin = this.box("m");
    this.border = this.box("b");
    this.content = this.box("c");
    this.label = this.box("l");
    root.append(style, this.margin, this.border, this.content, this.label);
  }

  private box(className: string): HTMLElement {
    const div = document.createElement("div");
    div.className = className;
    return div;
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
    const cs = getComputedStyle(target);
    const px = (v: string) => Number.parseFloat(v) || 0;
    const mt = px(cs.marginTop);
    const mr = px(cs.marginRight);
    const mb = px(cs.marginBottom);
    const ml = px(cs.marginLeft);
    const pt = px(cs.paddingTop) + px(cs.borderTopWidth);
    const pr = px(cs.paddingRight) + px(cs.borderRightWidth);
    const pb = px(cs.paddingBottom) + px(cs.borderBottomWidth);
    const pl = px(cs.paddingLeft) + px(cs.borderLeftWidth);
    place(this.margin, r.left - ml, r.top - mt, r.width + ml + mr, r.height + mt + mb);
    place(this.border, r.left, r.top, r.width, r.height);
    place(this.content, r.left + pl, r.top + pt, Math.max(0, r.width - pl - pr), Math.max(0, r.height - pt - pb));

    this.label.replaceChildren(...describe(target, r));
    const labelHeight = 20;
    const top =
      r.top - mt - labelHeight - 4 >= 0
        ? r.top - mt - labelHeight - 4
        : Math.min(r.bottom + mb + 4, window.innerHeight - labelHeight);
    this.label.style.left = `${Math.max(4, Math.min(r.left, window.innerWidth - 120))}px`;
    this.label.style.top = `${Math.max(0, top)}px`;
  }

  hide(): void {
    this.show(null);
  }

  destroy(): void {
    this.target = null;
    this.host.remove();
  }
}

function place(div: HTMLElement, left: number, top: number, width: number, height: number): void {
  div.style.left = `${left}px`;
  div.style.top = `${top}px`;
  div.style.width = `${Math.max(0, width)}px`;
  div.style.height = `${Math.max(0, height)}px`;
}

function span(className: string, text: string): HTMLSpanElement {
  const s = document.createElement("span");
  s.className = className;
  s.textContent = text;
  return s;
}

/** `tag#id.class.class [key] W × H`, as colored spans. */
export function describe(target: Element, rect: DOMRect): HTMLSpanElement[] {
  const parts = [span("t", target.tagName.toLowerCase())];
  if (target.id) parts.push(span("i", `#${target.id}`));
  const classes = Array.from(target.classList).slice(0, 4);
  if (classes.length > 0) parts.push(span("i", `.${classes.join(".")}`));
  const key = target.getAttribute("data-feedback-anchor");
  if (key) parts.push(span("k", ` [${key}]`));
  parts.push(span("s", `  ${Math.round(rect.width)} × ${Math.round(rect.height)}`));
  return parts;
}
