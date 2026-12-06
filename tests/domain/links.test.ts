import { describe, expect, it } from "vitest";
import { inspectLinks } from "@/lib/domain/links";

const only = (text: string) => {
  const [link, ...rest] = inspectLinks(text);
  expect(rest).toEqual([]);
  return link;
};

describe("finding links", () => {
  it("finds links with or without a scheme, ignoring surrounding punctuation", () => {
    const links = inspectLinks("Visit (https://example.com/a), www.example.org or shop.in.");
    expect(links.map((link) => link.host)).toEqual(["example.com", "www.example.org", "shop.in"]);
  });

  it("reads defanged links the way researchers share them", () => {
    expect(only("see hxxps://evil[.]xyz/login")?.host).toBe("evil.xyz");
    expect(only("see evil(.)top")?.host).toBe("evil.top");
  });

  it("doesn't mistake names, amounts or email addresses for links", () => {
    expect(inspectLinks("Mr.Sharma paid Rs.500 to help@bank.com")).toEqual([]);
    expect(inspectLinks("version 1.2 of the file.apk")).toEqual([]);
  });

  it("ignores text that only looks like a link", () => {
    expect(inspectLinks("https://[broken and https://localhost")).toEqual([]);
  });

  it("lists each link once and at most ten", () => {
    expect(inspectLinks("a.com a.com")).toHaveLength(1);
    const many = Array.from({ length: 12 }, (_, index) => `site${String(index)}.com`).join(" ");
    expect(inspectLinks(many)).toHaveLength(10);
  });

  it("shows links defanged and clipped, so they can't be clicked", () => {
    expect(only("https://evil.xyz/")?.display).toBe("evil[.]xyz");
    const long = only(`https://evil.xyz/${"p".repeat(60)}?q=1`)?.display ?? "";
    expect(long.startsWith("evil[.]xyz/ppp")).toBe(true);
    expect(long.endsWith("…")).toBe(true);
    const host = `${"a.".repeat(100)}com`;
    expect(only(`https://${host}`)?.display.length).toBeLessThanOrEqual(151);
  });
});

describe("link checks", () => {
  const signalsOf = (text: string) => only(text)?.signals;

  it("flags brand lookalikes and brands hidden in front of another site", () => {
    expect(signalsOf("hxxp://sbi-kyc-update.xyz/login")).toEqual([
      "link-lookalike",
      "link-risky-tld",
      "link-insecure",
    ]);
    expect(signalsOf("https://sbi.co.in.verify-now.com")).toEqual(["link-brand-in-subdomain"]);
  });

  it("flags look-alike letters, hidden destinations and app downloads", () => {
    expect(signalsOf("https://pаypal.com")).toEqual(["link-punycode"]);
    expect(signalsOf("https://sbi.co.in@203.0.113.9/login")).toEqual([
      "link-userinfo",
      "link-ip-host",
    ]);
    expect(signalsOf("https://files.example.com/update.apk")).toEqual(["link-app-download"]);
  });

  it("flags shortened links", () => {
    expect(signalsOf("bit.ly/3xYz")).toEqual(["link-shortener"]);
  });

  it("finds nothing wrong with a brand's own site", () => {
    expect(signalsOf("https://www.onlinesbi.sbi/login")).toEqual([]);
    expect(signalsOf("https://www.amazon.in/orders")).toEqual([]);
  });

  it("only calls a link insecure when the text itself said http://", () => {
    expect(signalsOf("example.com")).toEqual([]);
  });
});
