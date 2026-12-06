import { describe, expect, it } from "vitest";
import { BRANDS } from "@/lib/domain/brands.data";
import {
  brandMisuse,
  isOfficialFor,
  isRestricted,
  registrableDomain,
  topLevel,
} from "@/lib/domain/domains";

const misuse = (host: string) => {
  const found = brandMisuse(host);
  return found && `${found.brand.name}:${found.how}`;
};

describe("registrableDomain", () => {
  it("finds who owns a host, including two-part endings like co.in", () => {
    expect(registrableDomain("login.SBI.co.in")).toBe("sbi.co.in");
    expect(registrableDomain("sbi.co.in.verify-now.top")).toBe("verify-now.top");
    expect(registrableDomain("example.com")).toBe("example.com");
    expect(topLevel("a.b.xyz")).toBe("xyz");
  });
});

describe("restricted registries", () => {
  it("trust gov.in, nic.in and RBI's bank.in, which only verified owners can register", () => {
    expect(isRestricted("incometax.gov.in")).toBe(true);
    expect(isRestricted("sbi.bank.in")).toBe(true);
    expect(isRestricted("bank.in")).toBe(true);
    expect(isRestricted("gov.in.example.com")).toBe(false);
  });

  it("count as official for any brand", () => {
    const [sbi] = BRANDS;
    expect(sbi && isOfficialFor(sbi, "sbi.bank.in")).toBe(true);
    expect(sbi && isOfficialFor(sbi, "sbi.co.in")).toBe(true);
    expect(sbi && isOfficialFor(sbi, "sbi.com")).toBe(false);
  });
});

describe("brandMisuse", () => {
  it("leaves a brand's own domains and restricted registries alone", () => {
    expect(misuse("www.amazon.in")).toBeNull();
    expect(misuse("sbi.bank.in")).toBeNull();
    expect(misuse("example.com")).toBeNull();
  });

  it("catches brand words used as part of another domain", () => {
    expect(misuse("sbi-kyc-update.xyz")).toBe("SBI:lookalike");
    expect(misuse("amazon.xyz")).toBe("Amazon:lookalike");
  });

  it("catches digits swapped in for look-alike letters", () => {
    expect(misuse("amaz0n.in")).toBe("Amazon:lookalike");
    expect(misuse("paypa1.com")).toBe("PayPal:lookalike");
  });

  it("catches one-letter typos and brand-prefixed names for longer brand words", () => {
    expect(misuse("amazom.com")).toBe("Amazon:lookalike");
    expect(misuse("amazoon.com")).toBe("Amazon:lookalike");
    expect(misuse("amzon.com")).toBe("Amazon:lookalike");
    expect(misuse("netflixsupport.com")).toBe("Netflix:lookalike");
  });

  it("doesn't judge short brand words by typo or prefix, where real words collide", () => {
    expect(misuse("sbiology.com")).toBeNull();
    expect(misuse("amazing-deals.com")).toBeNull();
  });

  it("catches a brand placed in front of someone else's domain", () => {
    expect(misuse("sbi.co.in.verify-now.top")).toBe("SBI:subdomain");
    expect(misuse("secure-hdfc.login.example.net")).toBe("HDFC:subdomain");
  });
});
