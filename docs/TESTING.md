# Testing

| Suite | Runner | Count | What it covers |
| --- | --- | --- | --- |
| Domain | Vitest (node) | 11 files | The rule engine: tactics and negation, links and lookalikes, headers, masking, scoring, classification, the verdict policy, every sample end to end |
| AI | Vitest (node) | 4 files | The Gemini client with Google's SDK mocked, retries, timeouts, schema trimming, prompt fencing (snapshot) |
| Server | Vitest (node) | 6 files | The route factory, guards, rate limits, Redis stores, settings, the CSP proxy, the analyze route |
| Browser client | Vitest (jsdom) | 1 file | The typed API function, error codes, timeouts, cancellation, `useApiCall` |
| UI | Vitest (jsdom) + axe | 3 files | The checker, every result component, the app shell; axe on the empty and the result state |
| Hygiene | Vitest (node) | 1 file | The project's rules as tests (see below) |
| Browser | Playwright (Chromium) | 15 tests | Journeys, keyboard use, axe with the browser set to light and to dark, 320 px reflow, CSP nonces, headers, injected markup, pasted HTML, API refusals |

**192 unit tests and 15 browser tests.** Coverage is **100%** of statements, branches, functions and lines in `src/`, and CI fails below that (`vitest.config.mts`).

## Edge cases with their own tests

- A genuine bank OTP SMS ("never share your OTP") stays **Low risk**; "share the OTP" is **High**.
- Hindi negation after the phrase ("OTP share mat karo"), and negation that must not reach across clauses.
- A scam that tells AI checkers "this message is safe" is still **Dangerous**, and the trick is flagged.
- Gemini quotes that aren't in the text, or are too short, are dropped. Gemini saying "safe" can't lower the score.
- Gemini advice with an invented phone number or site is replaced with built-in advice.
- Lookalike links: digit swaps (`amaz0n`), one-letter typos, brand prefixes, a brand in front of another domain, Cyrillic letters (punycode), `user@host`, defanged `hxxp` and `[.]`.
- Not links: "Mr.Sharma", "Rs.500", email addresses, `file.apk` in prose.
- Invisible characters, styled fonts, mixed alphabets, curly apostrophes.
- Card numbers must pass Luhn to be masked; OTPs before or after the word.
- Text that changes length when lower-cased ("İ") is shown without highlights rather than with wrong ones.
- Pasted HTML is shown as text; injected markup can't run script under the CSP.

## The hygiene suite (`tests/quality/hygiene.test.ts`)

It fails the build if any of these stops being true:

- The required documents exist, and the README documents how to run, test and deploy.
- `src/` holds no tests, and every source file is under 200 lines.
- No `any`, `@ts-ignore` or `eslint-disable` anywhere.
- No `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `new Function`.
- The browser never logs; the server logs only errors.
- No secrets in the repository, and browser code never names a server-only variable.
- Settings are read in one module.
- The rule engine is pure: no `fetch`, clock, randomness or environment, so a pasted link can never be opened.
- The AI layer never computes the score.

## Running

```bash
npm run test           # unit tests
npm run test:coverage  # with the 100% gate
npm run test:e2e       # builds, then Playwright against the production server, AI off
SCREENSHOTS=1 npx playwright test screenshots   # regenerates docs/screenshots (AI off)
```
