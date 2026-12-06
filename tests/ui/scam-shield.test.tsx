import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ScamShield } from "@/components/ScamShield";
import { assessWithRules } from "@/lib/ai/assess";
import type { AnalyzeRequest } from "@/lib/contracts";
import { axeViolations } from "../support/axe";
import { bodyOf, json, stubFetch } from "../support/fetch";

/** Answers /api/analyze like the server does with AI off. */
function stubAnalyzer() {
  return stubFetch((_, init) => {
    const request = bodyOf(init) as AnalyzeRequest;
    return json({ source: "rules", notice: "ai-off", data: assessWithRules(request) });
  });
}

async function checkText(text: string) {
  const user = userEvent.setup();
  render(<ScamShield />);
  await user.type(screen.getByLabelText("Paste the message, email, link or chat"), text);
  await user.click(screen.getByRole("button", { name: "Check for scams" }));
  return user;
}

describe("ScamShield", () => {
  it("starts with an accessible form and teaches what it checks", async () => {
    const { container } = render(<ScamShield />);
    expect(screen.getByRole("heading", { name: "What Scam Shield looks for" })).toBeVisible();
    expect(screen.getByRole("radio", { name: "Detect automatically" })).toBeChecked();
    expect(screen.getByLabelText("Paste the message, email, link or chat")).toHaveAttribute(
      "placeholder",
      expect.stringMatching(/^e\.g\. "Dear customer/),
    );
    expect(await axeViolations(container)).toEqual([]);
  });

  it("asks for text instead of sending an empty check", async () => {
    const fetch = stubAnalyzer();
    await checkText("   ");
    expect(screen.getByText("Paste something to check first.")).toBeVisible();
    expect(screen.getByLabelText("Paste the message, email, link or chat")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("checks pasted text and shows the verdict, evidence and advice", async () => {
    const fetch = stubAnalyzer();
    await checkText("Urgent: share the OTP or your account will be blocked");
    const verdict = await screen.findByRole("heading", {
      level: 2,
      name: "Dangerous Phishing for your login details",
    });
    await waitFor(() => expect(verdict).toHaveFocus());
    expect(bodyOf(fetch.mock.calls[0]?.[1])).toEqual({
      text: "Urgent: share the OTP or your account will be blocked",
      kind: "auto",
    });
    expect(screen.getByRole("meter", { name: "Risk score" })).toHaveAttribute("aria-valuenow");
    expect(screen.getByText("share the OTP", { selector: "mark" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Asks for an OTP, PIN or password" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "What to do" })).toBeVisible();
    expect(screen.getByText(/rule-based check/)).toBeVisible();
  });

  it("has no accessibility violations once a result is showing", async () => {
    stubAnalyzer();
    await checkText("Dear customer, update your KYC at http://sbi-kyc.xyz");
    await screen.findByRole("heading", { level: 2, name: /risk|Dangerous/ });
    await screen.findByRole("heading", { name: "Already responded?" });
    expect(await axeViolations(document.body)).toEqual([]);
  });

  it("runs an example in one click, with its type", async () => {
    const fetch = stubAnalyzer();
    const user = userEvent.setup();
    render(<ScamShield />);
    await user.click(screen.getByRole("button", { name: "Courier email" }));
    await screen.findByRole("heading", { level: 2, name: /Dangerous/ });
    expect(bodyOf(fetch.mock.calls[0]?.[1])).toMatchObject({ kind: "email" });
    expect(screen.getByRole("radio", { name: "Email" })).toBeChecked();
    expect(screen.getByRole("heading", { name: "Links found" })).toBeVisible();
  });

  it("sends the type the reader picks", async () => {
    const fetch = stubAnalyzer();
    const user = userEvent.setup();
    render(<ScamShield />);
    await user.click(screen.getByRole("radio", { name: "Call or chat" }));
    await user.type(screen.getByLabelText("Paste the message, email, link or chat"), "Hello");
    await user.click(screen.getByRole("button", { name: "Check for scams" }));
    await screen.findByRole("heading", { level: 2, name: /Low risk/ });
    expect(bodyOf(fetch.mock.calls[0]?.[1])).toEqual({ text: "Hello", kind: "conversation" });
  });

  it("explains a failed check in plain words", async () => {
    stubFetch(() => json({ error: "RATE_LIMITED" }, 429));
    await checkText("hello");
    expect(await screen.findByRole("alert")).toHaveTextContent("Too many checks in a short time");
  });
});
