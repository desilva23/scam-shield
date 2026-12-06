# Design

**Mode:** Operate. The reader came to get a job done, so the page is a working tool first. Controls are standard; the visual direction adds type, palette, density and one signature move.

## Direction: dark premium, chosen by the product owner

- **One dark design:**
  - The ground is charcoal tinted cool (never pure black), with a soft violet glow behind the headline and a faint blue one at the side.
  - Surfaces step up in lightness: ground, card, raised card. Hairlines in the same cool hue separate sections.
  - The browser's own controls follow (`color-scheme: dark`).
- **Accent: violet.**
  - Deep violet with white text for the main action and the red-flag numbers.
  - A light violet tint for links, selected options and focus rings.
  - Glows are soft shadows in the accent's own colour, used only on the search box and the main button.
- **Level colours:** green, amber, orange and red, tuned light for a dark ground. They're used only where they carry the verdict:
  - The verdict card glows faintly in its level's colour.
  - The level is always named, with its own icon shape (circle, diamond, triangle, octagon), so colour is never the only signal.
- **Signature move: the specimen.** The checked text is shown with each flagged phrase highlighted and tagged with a numbered marker. The numbers match the red-flag list, so every reason points at its evidence, like the numbered callouts on RBI's "know your banknote" posters.
- **Type:** Atkinson Hyperlegible Next for everything, and Atkinson Hyperlegible Mono for web addresses. The face was designed so that confusable characters (l, I and 1; O and 0) look different, which is the point when the reader has to see `amaz0n`. It also helps older readers.
- **Scale:** fixed rem steps at a 1.2 ratio, plus one display size for the headline. Body text is 1.0625rem, because many readers are checking on a phone.
- **Motion:** one moment. The marker on the risk scale slides to its score when a verdict appears. It is off under `prefers-reduced-motion`.
- **Accessibility modes:**
  - Every text pair meets WCAG AA on the surface it sits on, checked by axe in the browser.
  - `prefers-contrast: more` removes the glows and brightens secondary text and borders.
  - `forced-colors` hands everything to system colours.

## Layout: centered, search-style

- **Top bar:** the wordmark, and a note that explanations come from Google Gemini.
- **Headline:** a centered question ("Is this message a scam?") and one line saying what the reader gets.
- **One search-style box:**
  - the text area;
  - then a toolbar with the type pills and the **Check for scams** button;
  - the box shows focus as a whole.
- **Examples:** centered chips under the box; one click runs a check.
- **Result:** the result appears in the same column under the examples. Focus moves to the verdict when it arrives. Before the first check, that space explains what Scam Shield looks for.
- **Phones:** the same single column, with the button at full width.
