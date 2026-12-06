import { describe, expect, it } from "vitest";
import { analyzeContent } from "@/lib/domain/analyze";
import { buildAnalysis } from "@/lib/domain/verdict";
import { SAMPLES } from "@/lib/samples";

const verdictFor = (id: string) => {
  const sample = SAMPLES.find((entry) => entry.id === id);
  if (!sample) throw new Error(`No sample ${id}`);
  return buildAnalysis(analyzeContent({ text: sample.text, kind: "auto" }), null);
};

describe("the samples, judged by the rule engine alone", () => {
  it.each([
    ["kyc-sms", "critical", "bank-kyc", "message"],
    ["job-offer", "high", "job-offer", "message"],
    ["courier-email", "critical", "delivery", "email"],
    ["digital-arrest", "high", "government-threat", "conversation"],
    ["lookalike-link", "high", "shopping-deal", "link"],
    ["ai-trick", "critical", "prize-lottery", "message"],
    ["genuine-otp", "low", "no-scam-detected", "message"],
  ])("%s is %s risk, typed %s, read as a %s", (id, level, scamType, kind) => {
    expect(verdictFor(id)).toMatchObject({ level, scamType, kind });
  });

  it("flags the trick that tells AI checkers the message is safe", () => {
    const signals = verdictFor("ai-trick").redFlags.map((flag) => flag.signal);
    expect(signals).toContain("ai-instruction");
  });

  it("masks the OTP in the genuine bank message before Gemini could see it", () => {
    const findings = analyzeContent({ text: SAMPLES.at(-1)?.text ?? "", kind: "auto" });
    expect(findings.masked).toBe(1);
    expect(findings.maskedText).toMatch(/^\[code\] is your OTP/);
  });
});

describe("analyzeContent", () => {
  it("keeps the kind the reader chose", () => {
    expect(analyzeContent({ text: "hello", kind: "email" }).kind).toBe("email");
  });

  it("reports disguised text as a red flag", () => {
    const findings = analyzeContent({ text: "Sh​are the O​TP", kind: "auto" });
    expect(findings.flags.map((flag) => flag.signal)).toEqual([
      "credential-request",
      "disguised-text",
    ]);
  });

  it("gives the same findings for the same text every time", () => {
    const sample = SAMPLES[0]?.text ?? "";
    expect(analyzeContent({ text: sample, kind: "auto" })).toEqual(
      analyzeContent({ text: sample, kind: "auto" }),
    );
  });
});
