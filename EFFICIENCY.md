# Efficiency

| Practice | Detail | Where |
| --- | --- | --- |
| AI only on request | Gemini is called once per check, only when the reader presses Check or picks an example; never while typing or on page load | `src/components/ScamShield.tsx` |
| Instant rules, bounded AI | The rule engine runs in milliseconds; Gemini gets one 15 s deadline with a low thinking level. A malformed reply gets one retry; a model that is out of quota or unavailable hands the request to Gemini 3.5 Flash-Lite, which has its own quota | `src/lib/ai/assess.ts`, `src/lib/ai/gemini.ts` |
| Shared cache | Identical checks are answered from a one-hour cache (Upstash Redis on Vercel), marked `X-Cache: HIT`, so the examples cost no model call after their first use | `src/lib/server/ai-route.ts`, `src/lib/server/stores.ts` |
| Small input, small output | Input capped at 5,000 characters and 32 KB; Gemini's reply is a compact JSON schema; the score never costs a model call | `src/lib/contracts.ts` |
| Lean browser bundle | Zod Mini (tree-shaken); the result view and the recovery panel are lazy-loaded after the first check; fonts are self-hosted by Next | `src/lib/zod.ts`, `src/components/ScamShield.tsx`, `src/components/AnalysisView.tsx` |
| Deliberate rendering | Derived values are memoised (`useMemo`), list rows are `memo`, handlers are `useCallback`; a newer check cancels the one in flight | `src/components/`, `src/lib/client/api.ts` |
| No wasted work | No server-side fetching of pasted links; no polling; no client-side analytics | `docs/DECISIONS.md` |
| Close to users | Functions run in Mumbai (`bom1`); standalone output | `vercel.json`, `next.config.ts` |

**Lighthouse on the live site (6 December 2026):** desktop 100 for performance, accessibility, best practices and SEO. Mobile: performance 99–100 on repeat runs (Total Blocking Time 80–100 ms, LCP about 1 s, CLS 0), and 100 for the other three.
