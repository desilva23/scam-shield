# Code quality

Measured on 6 December 2026. Every row is enforced by a tool that fails CI, not just claimed.

| Measure | Result | Enforced by |
| --- | --- | --- |
| TypeScript | `strict` plus `noUncheckedIndexedAccess`, `noImplicitOverride`, `noUnusedLocals/Parameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch` | `tsconfig.json`, `npm run typecheck` |
| Lint | typescript-eslint `strictTypeChecked` + `stylisticTypeChecked`, SonarJS `recommended`, Next core-web-vitals: **0 findings, 0 disabled rules** | `eslint.config.mjs`, `--max-warnings 0` |
| Type assertions | **0** in `src/` (only `as const`) | `consistent-type-assertions: never` |
| `any`, non-null assertions, `@ts-ignore`, `eslint-disable` | **0** | Lint and `tests/quality/hygiene.test.ts` |
| File size | Largest source file 180 lines (a data file); limit 200 | `max-lines`, hygiene test |
| Function size | Longest function 39 lines; median 9; limit 40 | `max-lines-per-function` |
| Complexity | Cyclomatic ≤ 10, nesting ≤ 3, parameters ≤ 4 | ESLint |
| Unused code | 0 unused files, exports or dependencies | Knip |
| Formatting | Prettier, 100 columns; `.editorconfig` | `npm run format:check` |
| App size | 61 source files, about 3,600 lines; tests in `tests/`, not `src/` | Hygiene test |

## Design that keeps it readable

- **Layers with one job each.** `lib/domain` is pure and holds every rule; `lib/ai` talks to Gemini; `lib/server` guards the route; components only render. The hygiene suite checks that the domain has no network, clock or environment access, and that the AI layer never computes the score.
- **Knowledge is data.** Phrases, brands, weights, advice and recovery steps live in `*.data.ts` files, so adding a scam pattern is a data change with a data test (`tests/domain/data.test.ts`).
- **Parse, don't cast.** One set of Zod schemas (`src/lib/contracts.ts`) validates the request on the server, describes the JSON Gemini must return, re-checks Gemini's reply, and validates the reply again in the browser.
- **Typed errors.** A closed set of codes (`src/lib/api-errors.ts`) shared by server and browser; no free text on the wire.
- **One way to do each thing.** One provider (Google Gemini via `@google/genai`), one analysis endpoint (plus a read-only health check), one typed client function, one route factory, one settings module, one deploy target.
- **Comments say why.** Each module opens with the reason it exists; decisions are recorded in [docs/DECISIONS.md](docs/DECISIONS.md).

Where to look: `src/lib/domain/verdict.ts`, `src/lib/domain/links.ts`, `src/lib/client/api.ts`, `src/lib/server/ai-route.ts`, `eslint.config.mjs`, `tests/quality/hygiene.test.ts`, [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
