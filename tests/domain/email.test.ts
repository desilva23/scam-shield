import { describe, expect, it } from "vitest";
import { hasEmailHeaders, inspectEmailHeaders } from "@/lib/domain/email";

const signals = (text: string) => inspectEmailHeaders(text).map((flag) => flag.signal);

describe("inspectEmailHeaders", () => {
  it("flags a brand name sent from an address the brand doesn't own", () => {
    expect(inspectEmailHeaders('From: "SBI Alerts" <alerts@sbi-secure.xyz>\nHello')).toEqual([
      { signal: "sender-mismatch", evidence: ['From: "SBI Alerts" <alerts@sbi-secure.xyz>'] },
    ]);
    expect(signals("From: Amazon Support <amazon.support.desk@gmail.com>")).toEqual([
      "sender-mismatch",
    ]);
  });

  it("trusts a brand's real domain and senders that name no brand", () => {
    expect(signals("From: HDFC Bank <alerts@hdfcbank.com>")).toEqual([]);
    expect(signals("From: Priya <priya@example.com>")).toEqual([]);
  });

  it("flags replies that go to a different domain", () => {
    const text = "From: Priya <priya@example.com>\nReply-To: claims@other.example.net";
    expect(inspectEmailHeaders(text)).toEqual([
      { signal: "reply-to-mismatch", evidence: ["Reply-To: claims@other.example.net"] },
    ]);
    expect(signals("From: a@example.com\nReply-To: b@mail.example.com")).toEqual([]);
  });

  it("clips very long header lines", () => {
    const [flag] = inspectEmailHeaders(`From: SBI ${"x".repeat(300)} <a@evil.xyz>`);
    expect(flag?.evidence[0]?.length).toBeLessThanOrEqual(151);
  });

  it("ignores text without a usable From address", () => {
    expect(signals("Hello there")).toEqual([]);
    expect(signals("From: SBI Alerts")).toEqual([]);
  });
});

describe("hasEmailHeaders", () => {
  it("recognises pasted headers at the top of the text", () => {
    expect(hasEmailHeaders("Subject: Your parcel\n\nHi")).toBe(true);
    expect(hasEmailHeaders("Hi, the subject: parcel")).toBe(false);
  });
});
