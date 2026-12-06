# Contributing

## Setup

```bash
npm ci
cp .env.example .env.local   # every key is optional; tests never call a real model
npm run dev
```

## Before you push

```bash
npm run check      # format, strict lint, unused code, typecheck, tests with 100% coverage
npm run test:e2e   # production build in Chromium, with axe in both themes
```

## Where code goes

- **Scam knowledge** (phrases, brands, weights, advice): the `*.data.ts` files in `src/lib/domain`. Adding a phrase or a brand needs no code change; `tests/domain/data.test.ts` keeps the data well formed.
- **Rules:** pure functions in `src/lib/domain`. No React, no clock, no network, no environment: the hygiene test enforces it.
- **AI:** `src/lib/ai`. The model never computes the score; it returns a `ModelOpinion` (`src/lib/contracts.ts`) that `src/lib/domain/verdict.ts` checks and merges.
- **Server:** the route factory in `src/lib/server/ai-route.ts` guards, validates, caches and falls back. Settings are read only in `src/lib/server/config.ts`.
- **Browser:** components render and dispatch; the one typed API function is in `src/lib/client/api.ts`.
- **Tests:** in `tests/<layer>/`, mirroring `src/`. Drive UI tests by role and label.

## Style

- TypeScript strict; typescript-eslint `strictTypeChecked` and `stylisticTypeChecked`, plus SonarJS `recommended`, at zero findings.
- No `any`, no casts except `as const`, no non-null assertions, no disabled lint rules.
- Files under 200 lines, functions under 40, complexity at most 10.
- Commit messages follow `type(scope): summary`, for example `feat(engine): flag APK download links`.

## Security

Never commit keys. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
