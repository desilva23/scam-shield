import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// Atkinson Hyperlegible was drawn so that easily confused characters (l, I, 1;
// O, 0) look different, which matters when the reader must spot "amaz0n".
// Next serves the files from this site, so the Content-Security-Policy stays 'self'.
const text = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-text",
  adjustFontFallback: false,
});
const mono = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Scam Shield: is this message a scam?",
  description:
    "Paste a suspicious message, email, link or offer. Scam Shield scores the risk, explains every red flag with Google Gemini, and tells you what to do next.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#173c47" },
    { media: "(prefers-color-scheme: dark)", color: "#0f2229" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en-IN" className={`${text.variable} ${mono.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to the checker
        </a>
        {children}
      </body>
    </html>
  );
}
