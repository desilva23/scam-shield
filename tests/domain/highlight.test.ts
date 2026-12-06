import { describe, expect, it } from "vitest";
import type { Analysis } from "@/lib/contracts";
import { flagNumbersIn, highlight } from "@/lib/domain/highlight";
import { reportText } from "@/lib/domain/report";

describe("highlight", () => {
  it("marks every occurrence of each quote, ignoring case", () => {
    expect(highlight("Act now. ACT NOW!", ["act now"])).toEqual([
      { start: 0, text: "Act now", marked: true },
      { start: 7, text: ". ", marked: false },
      { start: 9, text: "ACT NOW", marked: true },
      { start: 16, text: "!", marked: false },
    ]);
  });

  it("merges overlapping quotes into one highlight", () => {
    expect(highlight("share the OTP", ["share the", "the OTP"])).toEqual([
      { start: 0, text: "share the OTP", marked: true },
    ]);
  });

  it("finds links in the text from their defanged evidence", () => {
    expect(highlight("Go to evil.xyz/login now", ["evil[.]xyz/login"])).toEqual([
      { start: 0, text: "Go to ", marked: false },
      { start: 6, text: "evil.xyz/login", marked: true },
      { start: 20, text: " now", marked: false },
    ]);
    expect(flagNumbersIn("evil.xyz/login", [["evil[.]xyz/login"]])).toEqual([1]);
  });

  it("leaves text plain when no quote is found, or a quote is empty", () => {
    expect(highlight("hello", ["bye", ""])).toEqual([{ start: 0, text: "hello", marked: false }]);
  });

  it("skips highlighting when lower-casing would shift positions", () => {
    expect(highlight("İstanbul offer", ["offer"])).toEqual([
      { start: 0, text: "İstanbul offer", marked: false },
    ]);
  });
});

describe("flagNumbersIn", () => {
  it("numbers the red flags whose quotes appear in a highlighted run", () => {
    const evidence = [["act now"], ["share the otp"], ["now"], [""]];
    expect(flagNumbersIn("Act now", evidence)).toEqual([1, 3]);
    expect(flagNumbersIn("unrelated", evidence)).toEqual([]);
  });
});

describe("reportText", () => {
  const analysis: Analysis = {
    kind: "message",
    level: "high",
    score: 68,
    scamType: "bank-kyc",
    summary: "A fake bank alert.",
    redFlags: [
      { signal: "urgency", why: "Rush.", evidence: ["immediately"], origin: "rules" },
      { signal: "disguised-text", why: "Hidden.", evidence: [], origin: "rules" },
    ],
    links: [],
    actions: { now: ["Delete it."], avoid: ["Don't reply."], verify: ["Call your bank."] },
    masked: 0,
  };

  it("summarises the verdict, red flags and steps, ending with where to report", () => {
    const text = reportText(analysis);
    expect(text).toContain("Scam Shield check: High risk (68/100)");
    expect(text).toContain("Type: Bank or KYC impersonation");
    expect(text).toContain('- Rushes you to act now: "immediately"');
    expect(text).toContain("- Uses hidden or look-alike characters\n");
    expect(text).toContain("- Call your bank.");
    expect(text.endsWith("Report fraud: call 1930 or visit cybercrime.gov.in")).toBe(true);
  });

  it("says so when there are no red flags", () => {
    expect(reportText({ ...analysis, redFlags: [] })).toContain("Red flags: none found");
  });
});
