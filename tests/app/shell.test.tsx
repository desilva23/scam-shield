import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import ErrorPage from "@/app/error";
import RootLayout, { metadata, viewport } from "@/app/layout";
import Home from "@/app/page";
import { ErrorScreen } from "@/components/ErrorScreen";

vi.mock("next/server", () => ({ connection: vi.fn(() => Promise.resolve()) }));
vi.mock("@/app/globals.css", () => ({}));
// next/font is a build-time transform; here each font is just its CSS variable class.
vi.mock("next/font/google", () => ({
  Atkinson_Hyperlegible_Next: () => ({ variable: "font-text" }),
  Atkinson_Hyperlegible_Mono: () => ({ variable: "font-mono" }),
}));

describe("app shell", () => {
  it("sets the language, the fonts, a skip link and the page's description", () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <p>content</p>
      </RootLayout>,
    );
    expect(html).toContain('<html lang="en-IN" class="font-text font-mono">');
    expect(html).toContain('<a class="skip-link" href="#main">Skip to the checker</a>');
    expect(metadata.title).toBe("Scam Shield: is this message a scam?");
    expect(viewport).toEqual({ colorScheme: "dark", themeColor: "#0b0e14" });
  });

  it("renders the header, the checker and the footer with the official helpline", async () => {
    const html = renderToStaticMarkup(await Home());
    expect(html).toContain("<h1>Is this message a scam?</h1>");
    expect(html).toContain("Explained by Google Gemini");
    expect(html).toContain('<main id="main" tabindex="-1">');
    expect(html).toContain('href="tel:1930"');
  });

  it("uses the error screen for render failures", () => {
    expect(ErrorPage).toBe(ErrorScreen);
  });
});
