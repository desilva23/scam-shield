# Architecture

Scam Shield is one Next.js page and one API endpoint, plus `GET /api/health`. A deterministic rule engine decides the risk; Google Gemini explains it and may add red flags it can quote. The browser never talks to Gemini.

```mermaid
flowchart LR
  B[Browser: ScamShield] -- "POST /api/analyze (typed, validated twice)" --> G
  subgraph Server
    G["aiRoute guard: same origin · rate limit · 415 · 32 KB cap · Zod · cache"] --> R
    R["Rule engine (src/lib/domain): normalise · links · headers · tactics · mask"] --> P
    P["Gemini (src/lib/ai): fenced prompt · JSON schema · 15 s deadline · Flash, then Flash-Lite if out of quota"] --> V
    R --> V["verdict.ts: quotes checked · score from rules only · contact guard"]
  end
  V -- "{ source, notice?, data: Analysis }" --> B
  P -. "no key, error or timeout" .-> F["Rules-only verdict, same contract"] --> B
```

## The verdict policy (`src/lib/domain/verdict.ts`)

1. The rule engine always runs and finds red flags with evidence.
2. Gemini returns a `ModelOpinion`: scam type, summary, advice, and red flags, each with a quote.
3. A Gemini red flag is kept only if its quote is really in the (masked) text.
4. The score is `100 × (1 − Π(1 − weight))` over all red flags (`scoring.ts`). Gemini never sees or sets it, so it can raise the risk with evidence but never lower it.
5. Gemini's summary and advice are used only when its view agrees with the level, and never when they mention a phone number, email address or site other than the official reporting ones.
6. Without Gemini, the same contract is filled from the rules and the built-in guidance.

## `src/` map

| Folder | What lives there |
| --- | --- |
| `app/` | The page, the layout, the error screen, `api/analyze/route.ts` and the stylesheets |
| `components/` | The UI. Components render and dispatch; they never score anything |
| `lib/domain/` | The rule engine: pure functions plus `*.data.ts` knowledge files (phrases, brands, weights, advice, recovery steps) |
| `lib/ai/` | The Gemini client, the prompt, the JSON-schema adapter and the two assessors (with Gemini, rules only) |
| `lib/server/` | The route factory, request guards, rate limit, cache, Redis stores, CSP and settings |
| `lib/client/` | The one typed browser function for the API, and the `useApiCall` hook |
| `lib/contracts.ts` | Zod schemas for the request, the reply and the model's opinion; every wire type is inferred from them |
| `lib/api-errors.ts` | The closed set of error codes shared by server and browser |
| `proxy.ts` | A fresh Content-Security-Policy nonce for every page |

## Rule engine pipeline (`analyze.ts`)

| Step | Module | What it does |
| --- | --- | --- |
| Normalise | `normalize.ts` | Removes invisible characters, undoes styled fonts (NFKC), straightens quotes; records each disguise as evidence |
| Links | `links.ts`, `domains.ts` | Finds links with or without a scheme, including defanged ones; checks lookalike brands, brand-in-subdomain, punycode, `user@host`, IP hosts, APKs, risky endings, shorteners and `http` |
| Headers | `email.ts` | From display name vs. the address's domain; Reply-To on another domain |
| Tactics | `tactics.ts`, `phrases.data.ts` | Whole-word phrases in English and Hinglish, skipping warnings such as "never share your OTP" |
| Mask | `redact.ts` | Card numbers (Luhn), Aadhaar, PAN and OTPs, before anything goes to Gemini |
| Kind | `kind.ts` | Message, email, link or conversation, when the reader leaves it on automatic |
