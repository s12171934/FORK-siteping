import { Z_INDEX_MAX } from "../constants.js";
import { cssVariables, type ThemeColors } from "./theme.js";

/**
 * Build the Shadow DOM stylesheet.
 *
 * This build keeps only what lives in the shadow root: the submission toast
 * and the identity form with its fields and buttons. The comment popup,
 * markers, tooltip and element inspector sit on `document.body` and carry
 * their own styles. Surfaces read the `--sp-*` tokens of styles/theme.ts.
 *
 * Principles:
 * - :host uses `all: initial` to block inherited styles
 * - All classes prefixed with sp- (defense in depth)
 * - :focus-visible on all interactive elements
 * - prefers-reduced-motion and forced-colors support
 */
export function buildStyles(colors: ThemeColors): string {
  const dark = colors.scheme === "dark";
  return /* css */ `
    :host {
      all: initial;
      position: fixed;
      z-index: ${Z_INDEX_MAX};
      font-family: var(--sp-font);
      font-size: 14px;
      line-height: 1.5;
      color: var(--sp-text);
      /* Match native sub-controls (autofill, scrollbars, etc.) to the resolved theme */
      color-scheme: ${colors.scheme};
      -webkit-font-smoothing: antialiased;
      -moz-osx-font-smoothing: grayscale;
      ${cssVariables(colors)}

      /* Motion tokens (Emil Kowalski's curves): enter and answer the user with
         ease-out, move across the screen with ease-in-out, slide panels with
         the drawer curve. styles/animations.ts holds the shared rules. */
      --sp-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
      --sp-ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
      --sp-ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
      /* The one transition of controls: colours ease, the press answers fast. */
      --sp-tr: color 0.15s ease, background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease, transform 0.16s var(--sp-ease-out);

      /* The dim behind the identity form. */
      --sp-identity-overlay: ${dark ? "rgba(0, 0, 0, 0.5)" : "rgba(0, 0, 0, 0.2)"};
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    /* ============================
       Focus visible (accessibility)
       ============================ */

    :focus-visible {
      outline: 2px solid var(--sp-accent);
      outline-offset: 2px;
      /* Double-ring against any background colour: the bg-coloured halo
         separates the accent ring from busy host-page surfaces. */
      box-shadow: 0 0 0 4px var(--sp-bg);
    }

    button {
      touch-action: manipulation;
      -webkit-user-select: none;
      user-select: none;
    }

    :where(.sp-btn-primary, .sp-btn-ghost):not(:disabled):active {
      transform: scale(0.97);
    }

    /* ---- Submission outcome toast: a material capsule ---- */

    .sp-toast {
      position: fixed;
      left: 50%;
      bottom: 96px;
      transform: translateX(-50%);
      max-width: min(360px, calc(100vw - 32px));
      padding: 11px 18px;
      border-radius: 20px;
      background: var(--sp-material-thick);
      -webkit-backdrop-filter: var(--sp-material-blur);
      backdrop-filter: var(--sp-material-blur);
      color: var(--sp-text);
      font: 500 14px/1.35 var(--sp-font);
      letter-spacing: -0.01em;
      box-shadow: inset 0 0.5px 0 var(--sp-edge), var(--sp-shadow-float);
      cursor: pointer;
      animation: sp-toast-in 0.2s var(--sp-ease-out);
      transition: opacity 0.15s ease;
    }

    .sp-toast--leaving {
      opacity: 0;
    }

    .sp-toast[hidden] {
      display: none;
    }

    /* A failure carries a red dot before its text. */
    .sp-toast--error::before {
      content: "";
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-right: 8px;
      border-radius: 50%;
      background: var(--sp-type-bug);
      vertical-align: 1px;
    }

    @keyframes sp-toast-in {
      from { opacity: 0; transform: translate(-50%, 8px); }
    }

    /* ============================
       Identity Form
       ============================ */

    .sp-identity-backdrop {
      position: fixed;
      inset: 0;
      background: var(--sp-identity-overlay);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: ${Z_INDEX_MAX};
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .sp-identity-modal {
      border-radius: var(--sp-radius-xl);
      background: var(--sp-material-thick);
      -webkit-backdrop-filter: var(--sp-material-blur);
      backdrop-filter: var(--sp-material-blur);
      box-shadow: inset 0 0.5px 0 var(--sp-edge), var(--sp-shadow-sheet);
      width: 340px;
      max-width: calc(100vw - 32px);
      padding: 24px 20px 18px;
      color: var(--sp-text);
      transform: translateY(12px) scale(0.97);
      transition: transform 0.2s var(--sp-ease-out);
    }

    .sp-identity--open {
      opacity: 1;
    }

    .sp-identity--open .sp-identity-modal {
      transform: none;
    }

    .sp-identity-actions > button {
      flex: 1 1 0;
      height: 44px;
    }

    .sp-identity-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
      margin-top: 20px;
    }

    .sp-identity-title {
      font-family: var(--sp-font-display);
      font-size: 20px;
      font-weight: 700;
      color: var(--sp-text);
      letter-spacing: -0.022em;
    }

    /* Filled fields: focus lifts them to the row colour inside the accent ring. */
    .sp-input {
      width: 100%;
      height: 40px;
      padding: 0 12px;
      border-radius: var(--sp-radius);
      border: none;
      background: var(--sp-fill);
      color: var(--sp-text);
      font-family: var(--sp-font);
      font-size: 15px;
      letter-spacing: -0.01em;
      outline: none;
      transition: var(--sp-tr);
    }

    .sp-input::placeholder {
      color: var(--sp-text-secondary);
    }

    .sp-input:focus {
      background: var(--sp-row);
      box-shadow: var(--sp-ring);
    }

    .sp-input-label {
      font-size: 12px;
      font-weight: 500;
      letter-spacing: 0.02em;
      color: var(--sp-text-secondary);
      margin: 0 0 6px 4px;
      display: block;
    }

    /* ============================
       Buttons: filled, flat, rounded rectangles
       ============================ */

    .sp-btn-primary,
    .sp-btn-ghost {
      height: 40px;
      padding: 0 18px;
      border-radius: 12px;
      border: none;
      color: #fff;
      font-family: var(--sp-font);
      font-size: 15px;
      font-weight: 600;
      letter-spacing: -0.01em;
      cursor: pointer;
      transition: var(--sp-tr);
    }

    .sp-btn-primary {
      background: var(--sp-accent);
    }

    /* Secondary: a grey fill, the text colour. */
    .sp-btn-ghost {
      background: var(--sp-fill);
      color: var(--sp-text);
      font-weight: 500;
    }

    @media (hover: hover) and (pointer: fine) {
      .sp-btn-primary:hover {
        background: var(--sp-accent-dark);
      }

      .sp-btn-ghost:hover {
        background: var(--sp-fill-strong);
      }
    }

    .sp-btn-primary:disabled {
      opacity: 0.4;
      cursor: not-allowed;
      transform: none;
    }

    /* Solid surfaces asked for: the blur would only cost paint. */
    @media (prefers-reduced-transparency: reduce) {
      * {
        -webkit-backdrop-filter: none !important;
        backdrop-filter: none !important;
      }
    }

    @media (forced-colors: active) {
      .sp-btn-primary,
      .sp-btn-ghost,
      .sp-input,
      .sp-identity-modal {
        border: 2px solid ButtonText !important;
        background: Canvas !important;
        color: ButtonText !important;
      }

      .sp-btn-primary:focus-visible,
      .sp-btn-ghost:focus-visible,
      .sp-input:focus-visible {
        outline: 3px solid Highlight !important;
      }
    }

    /* Reduced motion: keyframes end at once; transitions keep their fades
       and colour changes, but nothing travels or scales. */
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after {
        animation-duration: 0.01ms !important;
        animation-delay: 0s !important;
        animation-iteration-count: 1 !important;
        transition-property: opacity, color, background-color, border-color, box-shadow, outline-color !important;
        transition-delay: 0s !important;
      }
    }
  `;
}
