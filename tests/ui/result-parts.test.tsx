import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { plural, sourceNote } from "@/components/copy";
import { CopyReport } from "@/components/CopyReport";
import { ErrorScreen } from "@/components/ErrorScreen";
import { LinkList } from "@/components/LinkList";
import { RecoveryPanel } from "@/components/RecoveryPanel";
import { RedFlagList } from "@/components/RedFlagList";
import { Specimen } from "@/components/Specimen";
import { Verdict } from "@/components/Verdict";
import { assessWithRules } from "@/lib/ai/assess";

const analysis = assessWithRules({ text: "Your OTP is 4821, share the OTP now", kind: "auto" });

describe("Verdict", () => {
  it("scrolls to the top of the screen smoothly and takes focus", () => {
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    render(<Verdict analysis={analysis} note="Rule-based." />);
    expect(scroll).toHaveBeenLastCalledWith({ behavior: "smooth", block: "start" });
    expect(screen.getByRole("heading", { level: 2 })).toHaveFocus();
  });

  it("jumps without animation when the reader prefers reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
    render(<Verdict analysis={analysis} note="Rule-based." />);
    expect(scroll).toHaveBeenLastCalledWith({ behavior: "auto", block: "start" });
  });

  it("names the level and type, and says when personal numbers were masked", () => {
    render(<Verdict analysis={analysis} note="Rule-based." />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(/High risk/);
    expect(screen.getByText(/1 personal number masked/)).toBeVisible();
  });
});

describe("plural", () => {
  it("adds an s for anything but one", () => {
    expect(plural(1, "red flag")).toBe("1 red flag");
    expect(plural(3, "red flag")).toBe("3 red flags");
  });
});

describe("sourceNote", () => {
  it("says who produced the verdict", () => {
    expect(sourceNote({ source: "ai" })).toMatch(/Google Gemini/);
    expect(sourceNote({ source: "rules", notice: "ai-off" })).toMatch(/switched off/);
    expect(sourceNote({ source: "rules", notice: "ai-failed" })).toMatch(/didn't answer/);
    expect(sourceNote({ source: "rules" })).toMatch(/rule-based check/);
  });
});

describe("Specimen", () => {
  it("numbers each highlighted phrase like the red-flag list", () => {
    render(
      <Specimen text="Act now and share the OTP" evidence={[["share the OTP"], ["Act now"]]} />,
    );
    expect(screen.getByText("(red flag 2)")).toBeInTheDocument();
    expect(screen.getByText("(red flag 1)")).toBeInTheDocument();
  });

  it("numbers a run once even when several of one flag's quotes overlap in it", () => {
    render(<Specimen text="Act now" evidence={[["act now", "act"]]} />);
    expect(screen.getByText("Act now", { selector: "mark" })).toBeVisible();
    expect(screen.getAllByText("(red flag 1)")).toHaveLength(1);
  });
});

describe("RedFlagList", () => {
  it("says so when nothing was found", () => {
    render(<RedFlagList flags={[]} />);
    expect(screen.getByText(/None of the common scam signals/)).toBeVisible();
  });

  it("notes the red flags Gemini spotted", () => {
    render(
      <RedFlagList
        flags={[{ signal: "secrecy", why: "Isolates you.", evidence: [], origin: "ai" }]}
      />,
    );
    expect(screen.getByText(/Spotted by Gemini/)).toBeVisible();
  });
});

describe("LinkList", () => {
  it("lists each link's problems, or says its address looks normal", () => {
    render(
      <LinkList
        links={[
          { display: "evil[.]xyz", host: "evil.xyz", signals: ["link-risky-tld"] },
          { display: "example[.]com", host: "example.com", signals: [] },
        ]}
      />,
    );
    expect(screen.getByText("Link ends in a domain popular with scammers")).toBeVisible();
    expect(screen.getByText(/No warning signs in the address itself/)).toBeVisible();
  });
});

describe("RecoveryPanel", () => {
  it("shows the first steps for what the reader already did", async () => {
    const user = userEvent.setup();
    render(<RecoveryPanel />);
    await user.click(screen.getByRole("radio", { name: "I paid money" }));
    expect(screen.getByText(/Call 1930 now/)).toBeVisible();
  });
});

describe("CopyReport", () => {
  it("copies the report, and says when the browser refuses", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockResolvedValueOnce()
      .mockRejectedValueOnce(new Error("denied"));
    render(<CopyReport analysis={analysis} />);
    await user.click(screen.getByRole("button", { name: "Copy report" }));
    expect(writeText.mock.calls[0]?.[0]).toMatch(/^Scam Shield check: High risk/);
    expect(screen.getByRole("status")).toHaveTextContent("Report copied.");
    await user.click(screen.getByRole("button", { name: "Copy report" }));
    expect(screen.getByRole("status")).toHaveTextContent("Couldn't copy here.");
  });
});

describe("ErrorScreen", () => {
  it("offers to try again", async () => {
    const reset = vi.fn();
    render(<ErrorScreen reset={reset} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledOnce();
  });
});
