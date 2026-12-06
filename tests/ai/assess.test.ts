import { beforeEach, describe, expect, it, vi } from "vitest";
import { assessWithGemini, assessWithRules } from "@/lib/ai/assess";
import { AiProviderError, AiResponseError } from "@/lib/ai/errors";
import { geminiJson } from "@/lib/ai/gemini";
import type { ModelOpinion } from "@/lib/contracts";

vi.mock("@/lib/ai/gemini", () => ({ geminiJson: vi.fn() }));
const gemini = vi.mocked(geminiJson);

const request = {
  text: "Urgent: share the OTP to stop your account being blocked",
  kind: "auto",
} as const;

const opinion: ModelOpinion = {
  scamType: "bank-kyc",
  summary: "A fake bank message after your OTP.",
  flags: [
    { signal: "credential-request", quote: "share the OTP", why: "Your OTP unlocks your account." },
  ],
  actions: {
    now: ["Delete the message."],
    avoid: ["Never share the OTP."],
    verify: ["Use your bank's app."],
  },
};

describe("assessWithGemini", () => {
  beforeEach(() => {
    gemini.mockReset();
  });

  it("merges Gemini's checked opinion into the rule engine's verdict", async () => {
    gemini.mockResolvedValue(JSON.stringify(opinion));
    const analysis = await assessWithGemini(request);
    expect(analysis.summary).toBe(opinion.summary);
    expect(analysis.redFlags[0]).toMatchObject({
      signal: "credential-request",
      why: "Your OTP unlocks your account.",
    });
    expect(gemini).toHaveBeenCalledTimes(1);
  });

  it("trims an over-long reply to the contract instead of rejecting it", async () => {
    gemini.mockResolvedValue(JSON.stringify({ ...opinion, summary: "s".repeat(900) }));
    const analysis = await assessWithGemini(request);
    expect(analysis.summary.length).toBeLessThanOrEqual(400);
  });

  it("retries a malformed reply once, then gives up", async () => {
    gemini.mockResolvedValueOnce("not json").mockResolvedValueOnce(JSON.stringify(opinion));
    await expect(assessWithGemini(request)).resolves.toMatchObject({ scamType: "bank-kyc" });
    gemini.mockReset();
    gemini.mockResolvedValue(JSON.stringify({ verdict: "scam" }));
    await expect(assessWithGemini(request)).rejects.toBeInstanceOf(AiResponseError);
    expect(gemini).toHaveBeenCalledTimes(2);
  });

  it("doesn't retry provider failures, so a slow or failing API can't stack up delay", async () => {
    gemini.mockRejectedValue(new AiProviderError("Gemini 503: overloaded", 503));
    await expect(assessWithGemini(request)).rejects.toBeInstanceOf(AiProviderError);
    expect(gemini).toHaveBeenCalledTimes(1);
  });
});

describe("assessWithRules", () => {
  it("gives a complete verdict without calling Gemini", () => {
    expect(assessWithRules(request)).toMatchObject({
      level: "high",
      scamType: "account-phishing",
    });
    expect(gemini).not.toHaveBeenCalled();
  });
});
