# Accessibility

WCAG 2.2 AA, checked by axe in component tests and in Chromium with the browser set to light and to dark (the design is dark in both), before and after a check: **0 violations**.

- The verdict never relies on colour: each level has its own name, icon shape and number.
- A new verdict takes focus and is announced; errors use `role="alert"`.
- Native controls only, fully usable from the keyboard; a skip link comes first.
- Atkinson Hyperlegible type, so look-alike characters in links are easy to tell apart.
- `prefers-contrast: more`, `forced-colors`, `prefers-reduced-motion`, and 320 px reflow are supported.

Details and the test for each item are in [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md).
