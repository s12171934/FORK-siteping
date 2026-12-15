// @vitest-environment jsdom
// A send must always end, so the popup (which holds the user while it is
// submitting) always restores. Real launcher + Annotator + Popup + client;
// only the DOM anchor helpers are mocked (jsdom has no layout), as in
// annotator-popup-reentry.test.ts. Issue #342.
import { type SitepingConfig, SitepingError, type SitepingStore } from "@siteping/core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { launch } from "../../src/launcher.js";
import { mockMatchMedia } from "../helpers.js";

mockMatchMedia(false);

vi.mock(new URL("../../src/dom/anchor.js", import.meta.url).pathname, () => ({
  findAnchorElement: vi.fn().mockReturnValue(document.body),
  generateAnchor: vi.fn().mockReturnValue({
    cssSelector: "body",
    xpath: "/html/body",
    textSnippet: "",
    elementTag: "BODY",
    elementId: undefined,
    textPrefix: "",
    textSuffix: "",
    fingerprint: "0:0:0",
    neighborText: "",
  }),
  rectToPercentages: vi.fn().mockReturnValue({ xPct: 0, yPct: 0, wPct: 1, hPct: 1 }),
}));

const identity = { name: "Ada", email: "ada@example.com" };
const base = { projectName: "p", forceShow: true, identity } as const;
const flush = () => new Promise((r) => setTimeout(r, 30));
const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!;
const isSending = () => document.querySelector('[role="dialog"] button[aria-busy="true"]') !== null;

let instance: ReturnType<typeof launch> | undefined;

/** Start an annotation, draw a rectangle, fill the form, click Send. Fake timers start at Send. */
async function drawAndSend(config: SitepingConfig) {
  instance = launch(config);
  await flush();
  instance.startAnnotation();
  await flush();
  const overlay = document.querySelector<HTMLElement>('div[role="application"]')!;
  overlay.dispatchEvent(new MouseEvent("mousedown", { clientX: 100, clientY: 100, bubbles: true }));
  overlay.dispatchEvent(new MouseEvent("mouseup", { clientX: 200, clientY: 200, bubbles: true }));
  await flush();
  dialog().querySelector<HTMLButtonElement>('button[data-type="bug"]')!.click();
  const textarea = dialog().querySelector("textarea")!;
  textarea.value = "the button is broken";
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
  vi.useFakeTimers(); // any timer armed by the send is under test control
  [...dialog().querySelectorAll("button")].find((b) => b.textContent?.includes("Send"))!.click();
  await vi.advanceTimersByTimeAsync(0);
  expect(isSending()).toBe(true);
}

/** Advance 1 s at a time until the popup leaves the submitting state. */
async function secondsUntilRestored(maxSeconds: number): Promise<number | null> {
  for (let s = 1; s <= maxSeconds; s++) {
    await vi.advanceTimersByTimeAsync(1000);
    if (!isSending()) return s;
  }
  return null;
}

const neverStore = {
  createFeedback: vi.fn(() => new Promise<never>(() => {})), // e.g. a remote call with no timeout
  getFeedbacks: vi.fn(async () => ({ feedbacks: [], total: 0 })),
  findByClientId: vi.fn(async () => null),
  updateFeedback: vi.fn(),
  deleteFeedback: vi.fn(),
  deleteAllFeedbacks: vi.fn(),
  verifyProjectOwnership: vi.fn(),
} satisfies SitepingStore;

describe("a send that never settles", () => {
  afterEach(() => {
    instance?.destroy(); // also when an assertion failed, so the next launch() mounts
    instance = undefined;
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.innerHTML = "";
  });

  it.each<[string, number, () => SitepingConfig]>([
    ["(a) store mode, createFeedback never settles", 30, () => ({ ...base, store: neverStore })],
  ])("%s: the popup restores at the bound and onError gets a retryable error", async (_name, bound, makeConfig) => {
    const onError = vi.fn();
    await drawAndSend({ ...makeConfig(), onError } as SitepingConfig);

    expect(await secondsUntilRestored(120), "seconds until the popup restores").toBe(bound);
    expect(onError.mock.calls[0]?.[0]).toBeInstanceOf(SitepingError);
    expect(onError.mock.calls[0]?.[0]).toMatchObject({ retryable: true });
  });
});
