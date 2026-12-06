import { describe, expect, it } from "vitest";
import type { ModelOpinion } from "@/lib/contracts";
import { analyzeContent } from "@/lib/domain/analyze";
import { GUIDANCE } from "@/lib/domain/guidance.data";
import { buildAnalysis } from "@/lib/domain/verdict";

const findingsFor = (text: string) => analyzeContent({ text, kind: "auto" });

function opinion(overrides: Partial<ModelOpinion> = {}): ModelOpinion {
  return {
    scamType: "bank-kyc",
    summary: "A fake bank alert trying to get your OTP.",
    flags: [],
    actions: { now: ["Delete it."], avoid: ["Don't reply."], verify: ["Open your bank's app."] },
    ...overrides,
  };
}

const OTP_SCAM = "Dear customer, share the OTP immediately or your account will be blocked.";

describe("buildAnalysis without Gemini", () => {
  it("scores the rule engine's red flags and uses built-in wording", () => {
    const analysis = buildAnalysis(findingsFor(OTP_SCAM), null);
    expect(analysis.level).toBe("critical");
    expect(analysis.redFlags.map((flag) => flag.signal)).toEqual([
      "credential-request",
      "threat",
      "urgency",
      "generic-greeting",
    ]);
    expect(analysis.redFlags.every((flag) => flag.origin === "rules")).toBe(true);
    expect(analysis.summary).toMatch(/^This is almost certainly a scam\./);
    expect(analysis.actions).toEqual(GUIDANCE["account-phishing"]);
  });

  it("reports no scam type for low-risk text", () => {
    const analysis = buildAnalysis(findingsFor("See you at lunch tomorrow."), null);
    expect(analysis).toMatchObject({ level: "low", score: 0, scamType: "no-scam-detected" });
    expect(analysis.summary).toMatch(/^No common scam signals found/);
  });
});

describe("buildAnalysis with Gemini", () => {
  it("adds red flags Gemini finds, raising the score, when the quote is really there", () => {
    const text = "Hello, kindly process the pending wire to the new vendor account today.";
    const before = buildAnalysis(findingsFor(text), null);
    const flags = [
      { signal: "payment-request" as const, quote: "process the pending wire", why: "Pressure." },
    ];
    const after = buildAnalysis(findingsFor(text), opinion({ scamType: "other-scam", flags }));
    expect(after.score).toBeGreaterThan(before.score);
    expect(after.redFlags).toContainEqual({
      signal: "payment-request",
      why: "Pressure.",
      evidence: ["process the pending wire"],
      origin: "ai",
    });
  });

  it("drops red flags whose quote isn't in the text, or is too short to mean anything", () => {
    const flags = [
      { signal: "secrecy" as const, quote: "tell nobody about this", why: "Invented." },
      { signal: "urgency" as const, quote: "a", why: "Too short." },
    ];
    const analysis = buildAnalysis(findingsFor("Hi, how are you?"), opinion({ flags }));
    expect(analysis.redFlags).toEqual([]);
  });

  it("drops Gemini red flags that misread a genuine warning as a request", () => {
    const text = "Your OTP is 4821. Never share your OTP with anyone. Don't tell anyone, ok?";
    const flags = [
      { signal: "credential-request" as const, quote: "share your OTP", why: "Misread." },
      { signal: "credential-request" as const, quote: "Never share your OTP", why: "Misread." },
      { signal: "secrecy" as const, quote: "Don't tell anyone", why: "Secrecy." },
    ];
    const analysis = buildAnalysis(findingsFor(text), opinion({ flags }));
    expect(analysis.redFlags.map((flag) => flag.signal)).toEqual(["secrecy"]);
  });

  it("can never lower the risk, even when Gemini says the text is safe", () => {
    const rulesOnly = buildAnalysis(findingsFor(OTP_SCAM), null);
    const fooled = opinion({ scamType: "no-scam-detected", summary: "This looks fine." });
    const analysis = buildAnalysis(findingsFor(OTP_SCAM), fooled);
    expect(analysis.score).toBe(rulesOnly.score);
    expect(analysis.summary).toBe(rulesOnly.summary);
    expect(analysis.scamType).toBe("account-phishing");
  });

  it("merges a red flag both found, keeping Gemini's specific reason and both quotes", () => {
    const flags = [{ signal: "urgency" as const, quote: "Share the OTP", why: "Rushes you." }];
    const analysis = buildAnalysis(findingsFor(OTP_SCAM), opinion({ flags }));
    expect(analysis.redFlags.find((flag) => flag.signal === "urgency")).toEqual({
      signal: "urgency",
      why: "Rushes you.",
      evidence: ["immediately", "Share the OTP"],
      origin: "rules",
    });
  });

  it("uses Gemini's summary, type and advice when it agrees with the verdict", () => {
    const analysis = buildAnalysis(findingsFor(OTP_SCAM), opinion());
    expect(analysis.scamType).toBe("bank-kyc");
    expect(analysis.summary).toBe("A fake bank alert trying to get your OTP.");
    expect(analysis.actions.now).toEqual(["Delete it."]);
  });

  it("replaces any summary or advice that mentions an unofficial number or site", () => {
    const risky = opinion({
      summary: "Call 1800 123 4567 to report it.",
      actions: {
        now: ["Call 9876543210."],
        avoid: ["Don't reply."],
        verify: ["Go to bank-help.com"],
      },
    });
    const analysis = buildAnalysis(findingsFor(OTP_SCAM), risky);
    expect(analysis.summary).not.toContain("1800");
    expect(analysis.actions.now).toEqual(GUIDANCE["bank-kyc"].now);
    expect(analysis.actions.avoid).toEqual(["Don't reply."]);
    expect(analysis.actions.verify).toEqual(GUIDANCE["bank-kyc"].verify);
  });

  it("ignores Gemini's scam label when the evidence leaves the risk low", () => {
    const analysis = buildAnalysis(findingsFor("See you at lunch."), opinion());
    expect(analysis.scamType).toBe("no-scam-detected");
    expect(analysis.summary).toMatch(/^No common scam signals found/);
  });
});
