import { describe, expect, it } from "vitest";
import { clip, normalizeText } from "@/lib/domain/normalize";

describe("normalizeText", () => {
  it("removes invisible characters and says how many there were", () => {
    const result = normalizeText("sh​are the O‍TP");
    expect(result.text).toBe("share the OTP");
    expect(result.disguises).toEqual(["2 invisible character(s) hidden in the text"]);
  });

  it("turns styled-font letters back into plain ones", () => {
    const result = normalizeText("𝐒𝐁𝐈 alert");
    expect(result.text).toBe("SBI alert");
    expect(result.disguises).toEqual(["3 letter(s) written in a styled font to dodge filters"]);
  });

  it("flags words that mix alphabets, such as a Cyrillic а in paypal", () => {
    expect(normalizeText("Log in to pаypal now").disguises).toEqual([
      'Mixed alphabets in "pаypal"',
    ]);
  });

  it("straightens curly quotes and collapses spaces, keeping line breaks", () => {
    expect(normalizeText("  don’t   tell “anyone”\nok ").text).toBe('don\'t tell "anyone"\nok');
  });

  it("reports nothing for ordinary text", () => {
    expect(normalizeText("Your order has shipped.").disguises).toEqual([]);
  });
});

describe("clip", () => {
  it("shortens long text and marks the cut", () => {
    expect(clip("abcdef", 3)).toBe("abc…");
    expect(clip("abc", 3)).toBe("abc");
  });
});
