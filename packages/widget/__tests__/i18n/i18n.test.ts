import { BUILTIN_LOCALES } from "@siteping/core";
import { describe, expect, it, vi } from "vitest";
import { en } from "../../src/i18n/en.js";
import {
  createT,
  getStatusLabel,
  getTypeLabel,
  interpolate,
  loadLocale,
  registerLocale,
  tWithParams,
} from "../../src/i18n/index.js";
import type { TranslationKey } from "../../src/i18n/types.js";

// Every loop below is driven by BUILTIN_LOCALES: adding a locale to core's
// list requires zero edits here — the new dictionary is picked up, checked
// for key parity, empty values and placeholder parity automatically.
const NON_EN_LOCALES = BUILTIN_LOCALES.filter((locale) => locale !== "en");
const EN_KEYS = Object.keys(en).sort() as TranslationKey[];

/** The distinct `{placeholder}` names a template expects, sorted. */
function placeholdersOf(template: string): string[] {
  return [...new Set([...template.matchAll(/\{(\w+)\}/g)].map(([, name]) => name as string))].sort();
}

// This build ships `en` (the fallback) and `ko`; every other built-in code of
// core's BUILTIN_LOCALES reads English.
const ENGLISH_ONLY = NON_EN_LOCALES.filter((locale) => locale !== "ko");

// ---------------------------------------------------------------------------
// loadLocale — every built-in resolves to a complete dictionary
// ---------------------------------------------------------------------------

describe("loadLocale", () => {
  it.each(NON_EN_LOCALES)("resolves the built-in locale %s with en's exact key set", async (locale) => {
    const dict = await loadLocale(locale);
    expect(dict).not.toBeNull();
    expect(Object.keys(dict ?? {}).sort()).toEqual(EN_KEYS);
  });

  it.each(ENGLISH_ONLY)("resolves %s to the English dictionary in this build", async (locale) => {
    expect(await loadLocale(locale)).toEqual(en);
  });

  it("returns the English dictionary as-is", async () => {
    expect(await loadLocale("en")).toBe(en);
  });

  it("returns null for an unknown locale code", async () => {
    expect(await loadLocale("zz")).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// createT — locale resolution
// ---------------------------------------------------------------------------

describe("createT", () => {
  it.each(NON_EN_LOCALES)("routes %s through its loaded dictionary", async (locale) => {
    const dict = await loadLocale(locale);
    const t = createT(locale);
    for (const key of EN_KEYS) {
      expect(t(key), `${locale} key "${key}"`).toBe(dict?.[key]);
    }
  });

  it.each(NON_EN_LOCALES)("resolves the language prefix of a full BCP-47 tag (%s-XX)", async (locale) => {
    const dict = await loadLocale(locale);
    const t = createT(`${locale}-XX`);
    expect(t("popup.submit")).toBe(dict?.["popup.submit"]);
  });

  it("returns English translations for 'en'", () => {
    const t = createT("en");
    expect(t("popup.submit")).toBe("Send");
    expect(t("popup.cancel")).toBe("Cancel");
  });

  // Spot check on the locale this build is for — the loops above guarantee
  // structure, this one guards the actual Korean wording.
  it("returns Korean translations for 'ko'", () => {
    const t = createT("ko");
    expect(t("popup.submit")).toBe("보내기");
    expect(t("popup.cancel")).toBe("취소");
    expect(t("identity.emailLabel")).toBe("이메일");
  });

  it("reads English for a built-in locale this build does not ship", () => {
    expect(createT("fr")("popup.submit")).toBe("Send");
  });

  it("is case-insensitive on the locale prefix", () => {
    expect(createT("EN")("popup.submit")).toBe("Send");
    expect(createT("KO-KR")("popup.submit")).toBe("보내기");
  });

  it("falls back to English for an unknown locale, with a warning", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(createT("zz")("popup.submit")).toBe("Send");
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it("falls back to English for an empty locale string", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(createT("")("popup.submit")).toBe("Send");
    warn.mockRestore();
  });

  it("returns the key itself for a missing translation key", () => {
    const t = createT("ko") as (key: string) => string;
    expect(t("nonexistent.key")).toBe("nonexistent.key");
  });
});

// ---------------------------------------------------------------------------
// registerLocale — custom + partial dictionaries
// ---------------------------------------------------------------------------

describe("registerLocale", () => {
  it("makes a custom locale available to createT", () => {
    registerLocale("xx", { ...en, "popup.submit": "SEND IT" });
    expect(createT("xx")("popup.submit")).toBe("SEND IT");
  });

  it("falls back to English per key for a partial dictionary", () => {
    registerLocale("yy", { "popup.submit": "Somente isto" });
    const t = createT("yy");
    expect(t("popup.submit")).toBe("Somente isto");
    expect(t("popup.cancel")).toBe(en["popup.cancel"]);
  });

  // The registry is a module singleton (and setup-i18n.ts has loaded every
  // built-in): the overridden key is one no other test in this file asserts
  // on in Korean.
  it("overrides one key of a built-in locale and keeps the rest of it (#303)", async () => {
    registerLocale("ko", { "fab.annotate": "댓글 달기" });
    const t = createT("ko");
    expect(t("fab.annotate")).toBe("댓글 달기");
    expect(t("popup.submit")).toBe("보내기");
    expect((await loadLocale("ko"))?.["fab.annotate"]).toBe("댓글 달기");
  });
});

// ---------------------------------------------------------------------------
// interpolate / tWithParams
// ---------------------------------------------------------------------------

describe("interpolate", () => {
  it("substitutes named placeholders", () => {
    expect(interpolate("{count} feedback markers displayed", { count: 3 })).toBe("3 feedback markers displayed");
  });

  it("leaves unknown placeholders untouched", () => {
    expect(interpolate("Hi {name}", { other: 1 })).toBe("Hi {name}");
  });

  it("stringifies numbers and booleans", () => {
    expect(interpolate("{n} / {flag}", { n: 5, flag: true })).toBe("5 / true");
  });

  it("tWithParams interpolates a translated template", () => {
    expect(tWithParams(createT("en"), "marker.count", { count: 7 })).toBe("Feedback markers shown: 7");
  });

  it("tWithParams fills every placeholder of a multi-param template", () => {
    expect(
      tWithParams(createT("en"), "marker.aria", { number: 2, type: "Bug", status: "In progress", message: "oops" }),
    ).toBe("Feedback #2: Bug, In progress — oops");
  });
});

// ---------------------------------------------------------------------------
// getTypeLabel / getStatusLabel
// ---------------------------------------------------------------------------

describe("getTypeLabel", () => {
  it.each([
    ["question", "Question"],
    ["change", "Change"],
    ["bug", "Bug"],
    ["other", "Other"],
  ] as const)("maps %s to %s in English", (type, label) => {
    expect(getTypeLabel(type, createT("en"))).toBe(label);
  });

  it("returns localized labels", () => {
    const t = createT("ko");
    expect(getTypeLabel("question", t)).toBe("질문");
    expect(getTypeLabel("change", t)).toBe("수정 요청");
    expect(getTypeLabel("bug", t)).toBe("버그");
    expect(getTypeLabel("other", t)).toBe("기타");
  });

  it("returns the raw type string for an unknown type", () => {
    expect(getTypeLabel("unknown-type", createT("fr"))).toBe("unknown-type");
  });
});

describe("getStatusLabel", () => {
  it.each([
    ["open", "panel.statusOpen"],
    ["in_progress", "panel.statusInProgress"],
    ["resolved", "panel.statusResolved"],
    ["wont_fix", "panel.statusWontFix"],
  ] as const)("maps %s to the %s catalog entry", (status, key) => {
    expect(getStatusLabel(status, createT("en"))).toBe(en[key]);
  });

  it("returns the raw value for an unknown status", () => {
    expect(getStatusLabel("archived", createT("en"))).toBe("archived");
  });
});

// ---------------------------------------------------------------------------
// Translation completeness — structure, emptiness, placeholder parity
// ---------------------------------------------------------------------------

describe("translation completeness", () => {
  it.each(BUILTIN_LOCALES)("%s has no empty translation values", async (locale) => {
    const dict = await loadLocale(locale);
    expect(dict).not.toBeNull();
    for (const [key, value] of Object.entries(dict ?? {})) {
      expect(value, `${locale} key "${key}" is empty`).not.toBe("");
    }
  });

  it.each(NON_EN_LOCALES)("%s uses exactly en's placeholders in every key", async (locale) => {
    const dict = await loadLocale(locale);
    expect(dict).not.toBeNull();
    for (const key of EN_KEYS) {
      const translated = dict?.[key];
      expect(translated, `${locale} is missing key "${key}"`).toBeDefined();
      expect(placeholdersOf(translated ?? ""), `${locale} key "${key}" placeholder mismatch`).toEqual(
        placeholdersOf(en[key]),
      );
    }
  });
});
