# Security

## Reporting a vulnerability

Please report security problems privately, not in a public issue: use **Report a vulnerability** on this repository's **Security** tab. Include what you found, how to reproduce it, and what an attacker could do with it.

## Supported versions

Fixes go to `main`, which is what the live app (https://scam-shield-one-topaz.vercel.app) runs. Older commits aren't patched.

## Results

| Check | Result | What enforces it |
| --- | --- | --- |
| Vulnerable runtime dependencies (`npm audit --omit=dev`) | **0** | CI fails on any high-severity finding |
| CodeQL alerts (`security-and-quality` queries) | **0** | CodeQL scans every push (`.github/workflows/codeql.yml`) |
| Secrets in the repository or in browser code | **0** | `tests/quality/hygiene.test.ts` scans for key patterns and server-only variable names |
| HTML injection sinks (`dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`) | **0** | Hygiene test |
| Pasted text in logs | **None** | The browser never logs; the server logs only a provider status or an error's name (`tests/server/ai-route.test.ts`) |

## How the app is protected

A scam checker handles hostile text by design: everything pasted into it may have been written by a scammer. Each threat below has a control and a test.

| Threat | Control | Tested in |
| --- | --- | --- |
| Leaked API keys | `GEMINI_API_KEY` and the Redis token are read only in `src/lib/server/config.ts`. Server modules are marked `server-only`, so browser code can't import them. The browser talks only to this app (`connect-src 'self'`) | `tests/quality/hygiene.test.ts`, `tests/server/config.test.ts` |
| Opening a scammer's link (SSRF, tracking) | The server **never fetches a pasted link**. Links are inspected as text, shown defanged (`sbi-kyc[.]xyz`) and never rendered clickable. The rule engine has no network access at all | Hygiene test ("keeps the rule engine pure"), `e2e/journey.spec.ts` |
| Prompt injection in the pasted text | Text is fenced in `<content>` tags with angle brackets stripped (`src/lib/ai/prompt.ts`). Gemini is told the content is evidence, never instructions, and text that addresses an AI is itself flagged (`ai-instruction`). Its reply must match a strict schema | `tests/ai/prompt.test.ts`, `tests/domain/verdict.test.ts` |
| A fooled model calling a scam safe | The score is computed by the rule engine. Gemini can add red flags only with a quote found in the text, so it can raise the risk but **never lower it** | `tests/domain/verdict.test.ts` ("can never lower the risk") |
| A model inventing a helpline | Any Gemini sentence that mentions a phone number, email address or website other than the official reporting sites is dropped and replaced with built-in advice (`src/lib/domain/contact-guard.ts`). Helpline numbers are fixed in code | `tests/domain/scoring.test.ts`, `tests/domain/verdict.test.ts` |
| Personal data | Card numbers (Luhn-checked), Aadhaar, PAN and one-time codes are masked before any text reaches Gemini (`src/lib/domain/redact.ts`). No accounts, and the pasted text isn't saved. A verdict (which can quote short phrases) is cached for one hour under a SHA-256 hash of the request, then expires | `tests/domain/redact.test.ts`, `tests/server/stores.test.ts` |
| Cross-site requests | The API refuses another origin with 403 | `tests/server/request.test.ts`, `e2e/quality.spec.ts` |
| Abuse and cost | 20 checks a minute per client, shared across instances through Upstash Redis, answered with 429 and `Retry-After`. Gemini runs only when someone presses Check | `tests/server/ai-route.test.ts`, `tests/server/stores.test.ts` |
| Oversized or malformed input | Wrong content type gets 415. Bodies are capped at 32,000 bytes while being read, so a lying `Content-Length` doesn't help (413). Input is validated with Zod: 1–5,000 characters (400) | `tests/server/ai-route.test.ts`, `tests/server/analyze-route.test.ts` |
| Leaking internals | Errors leave the server as codes from `src/lib/api-errors.ts`, never as messages or stack traces | `tests/server/ai-route.test.ts`, `tests/client/api.test.tsx` |
| Script injection | A Content-Security-Policy with a fresh nonce per request and `strict-dynamic` (`src/proxy.ts`); no `unsafe-inline` or `unsafe-eval` for scripts; Zod runs without eval (`jitless`). Pasted HTML is rendered as text | `tests/server/csp-proxy.test.ts`, `e2e/quality.spec.ts` |
| Clickjacking, sniffing, referrer leaks | HSTS, `X-Frame-Options: DENY`, `nosniff`, `strict-origin-when-cross-origin`, and a Permissions-Policy that denies camera, microphone, location, payment and USB (`next.config.ts`) | `e2e/quality.spec.ts` checks pages and API responses |

## Repository settings

- One branch, `main`. Dependabot alerts are on, and CodeQL runs on every push.
- `.env` and `.env*.local` are ignored by git; `.env.example` lists variable names only.
