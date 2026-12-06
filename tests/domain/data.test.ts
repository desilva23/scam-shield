import { describe, expect, it } from "vitest";
import { BRANDS, COMMON_TLDS, RISKY_TLDS } from "@/lib/domain/brands.data";
import { GUIDANCE } from "@/lib/domain/guidance.data";
import { LEVEL_INFO } from "@/lib/domain/levels.data";
import { PHRASES } from "@/lib/domain/phrases.data";
import { EXPOSURES, RECOVERY } from "@/lib/domain/recovery.data";
import { RISK_LEVELS, SCAM_TYPES, SIGNAL_IDS, TEXT_SIGNALS } from "@/lib/domain/signals";
import { SIGNALS } from "@/lib/domain/signals.data";

// The data files are the engine's knowledge. These tests keep them well formed,
// so a phrase or weight added later can't quietly break matching or scoring.

describe("signal catalogue", () => {
  it("gives every red flag a title, a reason and a weight between 0 and 1", () => {
    for (const id of SIGNAL_IDS) {
      const { title, why, weight } = SIGNALS[id];
      expect(title.length, id).toBeGreaterThan(0);
      expect(why.length, id).toBeGreaterThan(0);
      expect(weight, id).toBeGreaterThan(0);
      expect(weight, id).toBeLessThan(1);
    }
  });
});

describe("phrases", () => {
  it("are lower case, unique, and start and end with a letter or digit", () => {
    for (const signal of TEXT_SIGNALS) {
      const phrases = PHRASES[signal];
      expect(new Set(phrases).size, signal).toBe(phrases.length);
      for (const phrase of phrases) {
        expect(phrase, signal).toBe(phrase.toLowerCase());
        expect(phrase, signal).toMatch(/^\w.*\w$|^\w$/);
      }
    }
  });
});

describe("brands", () => {
  it("each own at least one domain, and their keywords are lower case", () => {
    for (const brand of BRANDS) {
      expect(brand.domains.length, brand.name).toBeGreaterThan(0);
      for (const keyword of brand.keywords) expect(keyword).toBe(keyword.toLowerCase());
    }
  });

  it("treat every risky ending as a link ending too", () => {
    for (const tld of RISKY_TLDS) expect(COMMON_TLDS.has(tld), tld).toBe(true);
  });
});

describe("guidance", () => {
  it("has advice of each kind for every scam type", () => {
    for (const type of SCAM_TYPES) {
      const { now, avoid, verify } = GUIDANCE[type];
      expect([now.length, avoid.length, verify.length], type).not.toContain(0);
    }
  });

  it("fits every built-in sentence within the reply's limits", () => {
    for (const type of SCAM_TYPES) {
      const lines = Object.values(GUIDANCE[type]).flat();
      for (const line of lines) expect(line.length, line).toBeLessThanOrEqual(240);
    }
    for (const level of RISK_LEVELS) expect(LEVEL_INFO[level].sentence.length).toBeLessThan(600);
  });

  it("never calls a level 'safe'", () => {
    for (const level of RISK_LEVELS) expect(LEVEL_INFO[level].label).not.toMatch(/safe/i);
  });

  it("has recovery steps for everything a reader may already have done", () => {
    for (const exposure of EXPOSURES) expect(RECOVERY[exposure].steps.length).toBeGreaterThan(1);
  });
});
