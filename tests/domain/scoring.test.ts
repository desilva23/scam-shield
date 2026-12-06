import { describe, expect, it } from "vitest";
import { detectKind } from "@/lib/domain/kind";
import { classifyScam } from "@/lib/domain/classify";
import { mentionsUnofficialContact } from "@/lib/domain/contact-guard";
import { LEVEL_THRESHOLDS, riskLevel, riskScore } from "@/lib/domain/scoring";
import type { SignalId } from "@/lib/domain/signals";

describe("riskScore", () => {
  it("is 0 with no red flags and grows with each one, never passing 100", () => {
    expect(riskScore([])).toBe(0);
    expect(riskScore(["urgency"])).toBe(20);
    expect(riskScore(["urgency", "threat"])).toBe(44);
    expect(riskScore(["credential-request", "remote-access", "link-lookalike"])).toBe(93);
  });

  it("counts a red flag once however often it appears", () => {
    expect(riskScore(["urgency", "urgency"])).toBe(20);
  });

  it("lets one strong red flag reach High on its own", () => {
    expect(riskLevel(riskScore(["credential-request"]))).toBe("high");
  });
});

describe("riskLevel", () => {
  it("maps scores to levels at the published thresholds", () => {
    expect(riskLevel(0)).toBe("low");
    expect(riskLevel(LEVEL_THRESHOLDS.medium - 1)).toBe("low");
    expect(riskLevel(LEVEL_THRESHOLDS.medium)).toBe("medium");
    expect(riskLevel(LEVEL_THRESHOLDS.high)).toBe("high");
    expect(riskLevel(LEVEL_THRESHOLDS.critical)).toBe("critical");
  });
});

describe("detectKind", () => {
  it("tells emails, single links, conversations and messages apart", () => {
    expect(detectKind("From: a@b.com\nSubject: hi")).toBe("email");
    expect(detectKind("https://example.com/x")).toBe("link");
    expect(detectKind("Caller: hello\nMe: who is this?")).toBe("conversation");
    expect(detectKind("Note: one line with a colon")).toBe("message");
    expect(detectKind("hello there")).toBe("message");
  });
});

describe("classifyScam", () => {
  const set = (...signals: SignalId[]) => new Set(signals);

  it("calls any remote-access request tech support", () => {
    expect(classifyScam("parcel parcel", set("remote-access"))).toBe("tech-support");
  });

  it("picks the topic with the most matching words", () => {
    expect(classifyScam("Your parcel is held. Pay the courier fee.", set())).toBe("delivery");
    expect(classifyScam("Cyber Cell inspector: digital arrest over a parcel", set())).toBe(
      "government-threat",
    );
  });

  it("falls back to phishing for bad links or credential requests, else a generic scam", () => {
    expect(classifyScam("click here", set("link-lookalike"))).toBe("account-phishing");
    expect(classifyScam("tell me", set("credential-request"))).toBe("account-phishing");
    expect(classifyScam("hurry up", set("urgency"))).toBe("other-scam");
  });
});

describe("mentionsUnofficialContact", () => {
  it("rejects phone numbers, email addresses and unofficial sites", () => {
    expect(mentionsUnofficialContact("Call 1800 425 3800 now")).toBe(true);
    expect(mentionsUnofficialContact("Write to help@bank.com")).toBe(true);
    expect(mentionsUnofficialContact("Visit www.bank-help.com")).toBe(true);
  });

  it("allows the official helpline and reporting sites", () => {
    expect(mentionsUnofficialContact("Call 1930 or visit cybercrime.gov.in")).toBe(false);
    expect(mentionsUnofficialContact("Report it at www.sancharsaathi.gov.in")).toBe(false);
    expect(mentionsUnofficialContact("Don't pay the Rs 49999 fee")).toBe(false);
  });
});
