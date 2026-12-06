# Problem statement alignment

**Brief:** "AI Scam Shield: Detect, Explain & Prevent Digital Scams. Build an AI-powered solution that can identify and assess digital scams such as phishing messages, fraudulent websites, fake offers, suspicious emails, and social-engineering attempts. The solution should explain why content appears risky and help users make safer decisions through clear, actionable guidance."

| ID | Requirement | How it's met | Implementation | Tested in |
| --- | --- | --- | --- | --- |
| R1 | Identify phishing messages | Tactic detection (OTP and password requests, urgency, threats, KYC) in English and Hinglish | `src/lib/domain/tactics.ts` | `tests/domain/tactics.test.ts` |
| R2 | Identify fraudulent websites | Link inspection without visiting: lookalike brands, brand-in-subdomain, punycode, `user@host`, IP hosts, APKs, risky endings, shorteners, `http` | `src/lib/domain/links.ts`, `domains.ts` | `tests/domain/links.test.ts`, `domains.test.ts` |
| R3 | Identify fake offers | Prize, lottery, job, cashback and investment bait; pay-first requests | `src/lib/domain/phrases.data.ts` | `tests/domain/analyze.test.ts` |
| R4 | Identify suspicious emails | From display name vs. address domain; Reply-To mismatch | `src/lib/domain/email.ts` | `tests/domain/email.test.ts` |
| R5 | Identify social engineering | Secrecy, authority impersonation ("digital arrest"), screen-sharing apps, moving to WhatsApp; call and chat transcripts | `src/lib/domain/phrases.data.ts`, `kind.ts` | `tests/domain/analyze.test.ts` |
| R6 | Assess the risk | A 0–100 score and four levels from fixed rules; same input, same result | `src/lib/domain/scoring.ts` | `tests/domain/scoring.test.ts` |
| R7 | Explain why it looks risky | Each red flag has a plain reason and its exact words, highlighted and numbered in the text; Gemini tailors the explanation | `src/lib/domain/verdict.ts`, `src/components/Specimen.tsx` | `tests/domain/verdict.test.ts`, `tests/ui/` |
| R8 | Clear, actionable guidance | Do now, Don't, and Check it safely for each scam type; official helpline and reporting sites | `src/lib/domain/guidance.data.ts`, `src/components/ActionPlan.tsx` | `tests/domain/data.test.ts` |
| R9 | Help users make safer decisions | "Already responded?" recovery steps; a copyable report for family or a complaint | `src/lib/domain/recovery.data.ts`, `src/components/RecoveryPanel.tsx` | `tests/ui/result-parts.test.tsx`, `e2e/journey.spec.ts` |
| R10 | AI-powered | Google Gemini explains, classifies, advises and adds quoted red flags; the rules keep it honest | `src/lib/ai/` | `tests/ai/` |
