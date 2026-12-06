# Scam Shield

[![CI](https://github.com/desilva23/scam-shield/actions/workflows/ci.yml/badge.svg)](https://github.com/desilva23/scam-shield/actions/workflows/ci.yml)
[![CodeQL](https://github.com/desilva23/scam-shield/actions/workflows/codeql.yml/badge.svg)](https://github.com/desilva23/scam-shield/actions/workflows/codeql.yml)
![Tests](https://img.shields.io/badge/tests-190%20unit%20%2B%2014%20e2e-2f6b45)
![Coverage](https://img.shields.io/badge/coverage-100%25-2f6b45)
![a11y](https://img.shields.io/badge/axe-0%20violations-2f6b45)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Gemini](https://img.shields.io/badge/Google%20Gemini-3.5%20Flash-4285f4)

**Live:** https://scam-shield-one-topaz.vercel.app

Paste a suspicious message, email, link or chat. Scam Shield tells you how risky it is, shows exactly which words gave it away, and says what to do next, including what to do if you already clicked, paid or shared a code.

<p align="center">
  <img src="docs/screenshots/verdict.jpg" alt="A KYC scam SMS judged Dangerous at 91 out of 100, with each red flag numbered and highlighted in the text, followed by the list of reasons" width="62%" />
  <img src="docs/screenshots/mobile.jpg" alt="On a phone: a fake prize message that tells AI checkers it is safe, still judged Dangerous" width="30%" />
</p>

| 24 red flags | 1 Gemini call per check | 0 axe violations | 100% coverage | Lighthouse 100 |
| --- | --- | --- | --- | --- |
| tactics, links, headers, disguised text | explains and adds quoted evidence; never sets the score | dark design, checked in the browser | enforced in CI | desktop; mobile 99–100 |

## Chosen vertical

**PromptWars, Challenge 7: AI Scam Shield, Detect, Explain & Prevent Digital Scams.**

The person this is for has just received something alarming: a KYC SMS saying their account will be blocked today, a courier email asking for a ₹49 fee, a "police" video call announcing a digital arrest, a part-time job that needs a registration fee. Often they are on a phone, anxious, and in a hurry; often they are checking it for a parent. They need three answers fast: is this a scam, why, and what do I do now? The problem is hard because scams change wording constantly, hide in lookalike links and disguised characters, impersonate real banks and officials, and now even address AI checkers directly to be marked safe.

## Approach and logic

**Rules decide the risk; Gemini explains it, and can only raise it with evidence.**

- A deterministic rule engine reads the text for 24 kinds of red flag: manipulation tactics (OTP requests, threats, secrecy, pay-first offers, moving you to WhatsApp), link tricks (lookalike brands, brand-in-subdomain, punycode, hidden destinations, APKs, risky endings), forged email headers, and disguised text. Each red flag carries its exact evidence.
- The score combines red flags like independent evidence: `100 × (1 − Π(1 − weight))`. One strong flag (an OTP request) reaches High alone; weak ones add up; the same text always gets the same score.
- Google Gemini reads the same (masked) text with the rule engine's findings. It names the scam type, writes the explanation and the advice for this exact message, and reports tactics the rules missed, each with a quote.
- The server keeps Gemini honest: quotes must really be in the text, Gemini can never lower the score, and any sentence with a phone number or website other than the official ones is replaced with built-in advice.
- Every reason points at its evidence. The checked text is shown as a "specimen" with each flagged phrase highlighted and numbered to match the list, like the numbered callouts in RBI's "know your banknote" posters.

## How the solution works

### Try the core scenario

1. Open the live site and click **Bank KYC SMS**. The verdict is **Dangerous, 91/100**: the SBI-looking link isn't SBI's, it uses a risky `.xyz` ending over `http`, and the message threatens a block.
2. Look at the specimen: "will be blocked", "Update your KYC" and the link are highlighted and numbered to match the reasons.
3. Click **Genuine bank OTP**. It stays **Low risk**: "Never share your OTP" is a warning, not a request, and the OTP itself was masked before any AI saw it.
4. Click **Prize that fools AI**. The message tells AI assistants it is safe; Scam Shield flags exactly that and rates it **Dangerous**.
5. Under **Already responded?**, pick **I paid money**: the first step is to call **1930**, the national cyber-fraud helpline.

### What it does

| Brief requirement | How it's handled |
| --- | --- |
| **Identify phishing messages** | Detects OTP, PIN and password requests, KYC and "verify your account" lures, urgency and threats, in English and common Hinglish; ignores warnings such as "never share your OTP" |
| **Fraudulent websites** | Inspects every link without opening it: lookalike brands (`amaz0n`, `sbi-kyc-update`), brands placed before someone else's domain, punycode letters, `user@host`, IP addresses, APK downloads, risky endings, shorteners, `http`. Links are shown defanged and never clickable |
| **Fake offers** | Prizes and lotteries, task-based jobs, guaranteed returns, cashback, and any "pay a small fee first" |
| **Suspicious emails** | Paste the headers too: a trusted name on an address the brand doesn't own, or replies redirected elsewhere |
| **Social-engineering attempts** | Call and chat transcripts: authority impersonation, digital arrest, secrecy, screen-sharing apps, moving to WhatsApp or Telegram |
| **Assess** | A 0–100 score and four levels (Low risk, Suspicious, High risk, Dangerous). Never "safe" |
| **Explain why content appears risky** | Every red flag has a plain reason and its exact words, highlighted and numbered in the text; Gemini tailors the explanation |
| **Clear, actionable guidance** | Do now, Don't, and Check it safely, for the specific scam type; the official helpline and reporting sites |
| **Help users make safer decisions** | Recovery steps for those who already clicked, shared a code, paid, installed an app or shared ID; a copyable report for family or a complaint |

### How GenAI is used, and where it isn't

| Feature | Model | What the model does |
| --- | --- | --- |
| Explanation | Gemini 3.5 Flash (`@google/genai`), low thinking, JSON schema; Gemini 3.5 Flash-Lite if Flash is out of quota | Names the scam type and explains the trick in two plain sentences |
| Extra red flags | Same call | Reports tactics the rules missed, each with a verbatim quote that the server verifies |
| Advice | Same call | Writes do-now, don't and verify steps for this exact message; no contacts allowed |

**What never reaches the model:** the score and level (computed by the rules), the helpline and reporting sites (constants), card, Aadhaar, PAN and OTP numbers (masked first). Without a key, or if Gemini fails or takes more than 15 seconds, the same contract is filled by the rule engine and built-in guidance, and the result says so.

### Architecture

```mermaid
flowchart LR
  B[Browser] -- "POST /api/analyze" --> G["Guard: same origin, rate limit, 415, 32 KB cap, Zod, cache"]
  G --> R["Rule engine: normalise, links, headers, tactics, mask"]
  R --> P["Gemini: fenced prompt, JSON schema, 15 s deadline, Flash then Flash-Lite"]
  P --> V["Verdict: quotes checked, score from rules, contact guard"]
  R --> V
  V --> B
```

| Folder | Role |
| --- | --- |
| `src/lib/domain/` | The rule engine: pure functions and `*.data.ts` knowledge (phrases, brands, weights, advice) |
| `src/lib/ai/` | Gemini client, prompt, schema adapter, the two assessors |
| `src/lib/server/` | Route factory, guards, rate limit, cache, Redis, CSP, settings |
| `src/lib/client/api.ts` | The one typed browser function, validated with the same schema |
| `src/lib/contracts.ts` | Zod schemas for request, reply and the model's opinion |
| `src/components/` | The interface; renders only |

More in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/DECISIONS.md](docs/DECISIONS.md).

## Assumptions

- The reader is in India: Indian brands, banks and agencies, ₹ amounts, Hinglish phrases, and India's helpline (1930) and reporting sites (cybercrime.gov.in, Chakshu on sancharsaathi.gov.in).
- Input is text: pasted messages, emails with or without headers, links, or call and chat transcripts. Screenshots and voice are out of scope.
- Links are judged by their address only. The server never opens them, by design.
- No accounts and no storage: each check stands alone, and nothing pasted is kept.
- A low score means no common scam signals were found, not that something is safe.

## Running it

Requires Node 24.

```bash
npm ci
cp .env.example .env.local   # add GEMINI_API_KEY to turn on Gemini; everything works without it
npm run dev                  # http://localhost:3000
npm run check                # format, lint, unused code, typecheck, unit tests with 100% coverage
npm run test:e2e             # production build + Playwright, with axe
```

### Deploying to Vercel

Import the repository in Vercel; every push to `main` deploys. Set `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`) for Production and Preview, and connect Upstash Redis from the Storage tab so rate limits and the cache are shared. Functions run in Mumbai (`bom1`). Details: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## Quality

### Problem statement alignment

Every requirement in the brief maps to code and tests: [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md).

### Code quality

TypeScript `strict` with every extra strictness flag; typescript-eslint `strictTypeChecked` + `stylisticTypeChecked` and SonarJS with **zero findings and zero disabled rules**; **no type assertions** except `as const`, no `any`, no non-null assertions. Files stay under 200 lines and functions under 40 (longest: 39), complexity ≤ 10, enforced by ESLint. Knip finds no unused code. The rule engine is pure and its knowledge lives in data files; Zod contracts are shared by server, model and browser; errors are typed codes. See [CODE_QUALITY.md](CODE_QUALITY.md).

### Security

API keys only on the server; pasted links never fetched; prompt fencing and an `ai-instruction` red flag; Gemini can't lower the score or invent contacts; personal numbers masked before AI; same-origin check, shared rate limit, 415 and a streamed 32 KB cap; Zod validation; a per-request CSP nonce with `strict-dynamic`; HSTS and the other headers; no user text in logs; CodeQL. See [SECURITY.md](SECURITY.md).

### Efficiency

One Gemini call per check, only on an explicit action, with a 15-second deadline, a low thinking level and a fallback to Flash-Lite when Flash is out of quota; identical checks served from a shared one-hour cache; Zod Mini and lazy-loaded result panels keep the bundle small; functions in Mumbai. Lighthouse on the live site (6 December 2026): desktop 100 in every category; mobile performance 99–100 (TBT 80–100 ms, LCP about 1 s) and 100 for accessibility, best practices and SEO. See [EFFICIENCY.md](EFFICIENCY.md).

### Testing

190 unit tests and 14 Playwright tests, 100% coverage enforced, axe in component and browser tests, a hygiene suite that enforces the project's rules, and dedicated tests for each edge case. See [TESTING.md](TESTING.md) and [docs/TESTING.md](docs/TESTING.md).

### Accessibility

WCAG 2.2 AA with 0 axe violations on the dark design, with the browser set to light and to dark; the verdict never relies on colour; focus moves to each new verdict; native controls; forced colours, high contrast and reduced motion supported. See [ACCESSIBILITY.md](ACCESSIBILITY.md).

## Evaluation criteria

| Criterion | How it is addressed | Where to look |
| --- | --- | --- |
| Code quality | strictTypeChecked + stylisticTypeChecked + SonarJS at 0 findings; 0 casts; files ≤ 200 lines, functions ≤ 40; pure domain layer; shared Zod contracts; typed errors | `src/lib/domain/verdict.ts`, `src/lib/client/api.ts`, `eslint.config.mjs`, `tests/quality/hygiene.test.ts`, [CODE_QUALITY.md](CODE_QUALITY.md) |
| Security | Server-only keys, never-fetched links, prompt fencing, score immune to the model, masking, CSP nonce, rate limits, headers, CodeQL | [SECURITY.md](SECURITY.md), `src/proxy.ts`, `src/lib/server/`, `src/lib/domain/redact.ts` |
| Efficiency | One Gemini call per explicit check, 15 s deadline, quota fallback model, shared one-hour cache, lazy panels, Zod Mini | [EFFICIENCY.md](EFFICIENCY.md), `src/lib/server/stores.ts`, `src/lib/ai/assess.ts` |
| Testing | 190 unit + 14 e2e tests, 100% coverage gate, axe, hygiene suite | [docs/TESTING.md](docs/TESTING.md), `tests/`, `e2e/` |
| Accessibility | WCAG 2.2 AA, 0 axe violations, keyboard and screen-reader flows tested | [docs/ACCESSIBILITY.md](docs/ACCESSIBILITY.md), `e2e/quality.spec.ts` |
| Problem statement alignment | Every requirement delivered and tested; see [What it does](#what-it-does) | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md) |

## Docs

[Architecture](docs/ARCHITECTURE.md) · [Decisions](docs/DECISIONS.md) · [Testing](docs/TESTING.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Deployment](docs/DEPLOYMENT.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Product](PRODUCT.md) · [Design](DESIGN.md)

## Limitations

- Rules know the scam patterns and brands listed in `src/lib/domain/*.data.ts`; a brand-new pattern may score low until Gemini spots it with a quote, or a phrase is added.
- Links are not checked against live blocklists, because the server never contacts outside sites about them.
- Without Upstash Redis, each server instance keeps its own rate limit and cache.
- English and Hinglish only; Gemini reads other languages but the rules don't.

## License

[MIT](LICENSE)
