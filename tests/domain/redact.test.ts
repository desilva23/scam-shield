import { describe, expect, it } from "vitest";
import { maskPersonalData } from "@/lib/domain/redact";

describe("maskPersonalData", () => {
  it("masks card numbers that pass the Luhn check, and only those", () => {
    expect(maskPersonalData("Card 4111 1111 1111 1111 blocked")).toEqual({
      text: "Card [card number] blocked",
      masked: 1,
    });
    expect(maskPersonalData("Ref 1234567890123").masked).toBe(0);
  });

  it("masks Aadhaar and PAN numbers", () => {
    expect(maskPersonalData("Aadhaar 2345 6789 0123, PAN ABCDE1234F").text).toBe(
      "Aadhaar [Aadhaar number], PAN [PAN]",
    );
  });

  it("masks one-time codes written before or after the word", () => {
    expect(maskPersonalData("482913 is your OTP").text).toBe("[code] is your OTP");
    expect(maskPersonalData("Your OTP: 4829").text).toBe("Your OTP: [code]");
  });

  it("leaves text without personal numbers untouched", () => {
    expect(maskPersonalData("Pay Rs 499 today")).toEqual({ text: "Pay Rs 499 today", masked: 0 });
  });
});
