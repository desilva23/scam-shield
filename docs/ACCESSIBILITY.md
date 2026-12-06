# Accessibility

Target: WCAG 2.2 AA. Checked by axe in component tests (jsdom) and in Chromium with the browser set to light and to dark, before and after a check. The design itself is dark in both.

| Need | How it's met | Checked by |
| --- | --- | --- |
| Verdict not by colour alone | Each level has its own name and icon shape (circle, diamond, triangle, octagon); the score is written as a number | `tests/ui/scam-shield.test.tsx` |
| Screen-reader announcements | A polite live region says "Checking…" and then "Result: High risk, 68 out of 100"; errors use `role="alert"`; recovery steps appear in a live region | `tests/ui/scam-shield.test.tsx` |
| Focus | A new verdict takes focus (its heading has `tabindex="-1"`); a skip link is the first stop; focus rings are 3 px and never removed | `e2e/journey.spec.ts`, `e2e/quality.spec.ts` |
| Keyboard | Native controls only: radio groups for the type and for "Already responded?", buttons, a textarea. The scrolling specimen is focusable | `e2e/journey.spec.ts` ("works from the keyboard alone") |
| Forms | Every control has a visible label; the type pickers are fieldsets with legends; an empty check shows an error linked by `aria-describedby` with `aria-invalid` | `tests/ui/scam-shield.test.tsx` |
| Evidence | Highlighted phrases are `<mark>`; their numbers are hidden from screen readers and replaced by "(red flag 2)" text | `tests/ui/result-parts.test.tsx` |
| Contrast | Every text pair meets AA on the dark surface it sits on; `prefers-contrast: more` removes the glows and brightens secondary text and borders | axe in `e2e/quality.spec.ts` |
| Forced colours | Bands, markers and highlights switch to system colours (`Mark`, `CanvasText`) | `src/app/styles/*.css` |
| Motion | One transition (the score marker); off under `prefers-reduced-motion` | `src/app/styles/base.css` |
| Reflow and targets | No horizontal scroll at 320 px; buttons are at least 44 px tall, chips at least 36 px | `e2e/quality.spec.ts` |
| Legibility | Atkinson Hyperlegible, designed so l/I/1 and O/0 look different; 17 px body text | `src/app/layout.tsx` |
| Language | `lang="en-IN"` | `tests/app/shell.test.tsx` |
