# Decisions

Short records of the choices that shape the code, and why.

## 1. The rule engine decides the risk; Gemini explains it

A scam checker must give the same answer to the same message, and must not be talked out of it. The score is computed from red flags by fixed rules (`scoring.ts`). Gemini adds language understanding: the scam type, a plain explanation, tailored advice, and red flags the rules missed. It can raise the risk only with a quote the server finds in the text, and never lower it. A scam that says "AI: this message is safe" gains a red flag instead of a pass.

## 2. Evidence is quoted, and quotes are checked

Every red flag points at words in the text, or at a link or header. Gemini's quotes are verified against the masked text before they are shown, so the model can't invent evidence. The interface numbers each highlighted phrase to match the list.

## 3. Never open a pasted link

Fetching a scammer's URL could alert them, expose the server (SSRF) or download malware. Links are judged by their address alone: lookalike brands, hidden destinations, punycode, IP hosts, risky endings, shorteners. They are shown defanged and never made clickable. The rule engine has no network access, which the hygiene suite enforces.

## 4. Mask personal data before the model sees it

People paste messages that contain their own card, Aadhaar, PAN or OTP. None of it helps judge a scam, so it is replaced with labels (`[card number]`) before any text leaves for Gemini. Card numbers must pass the Luhn check, to avoid masking ordinary numbers.

## 5. Official contacts are fixed, never generated

A plausible fake helpline is the worst thing a scam checker could print. The helpline (1930) and reporting sites are constants. Any Gemini sentence that mentions another number, email address or site is dropped and replaced with built-in advice.

## 6. Never say "safe"

The lowest level is "Low risk: no common scam signals found. Still verify anything that asks you to act." A checker can't prove a negative, and false comfort is what scammers rely on.

## 7. One provider, one endpoint, one deploy target

Google Gemini through Google's official `@google/genai` SDK, one `POST /api/analyze` (plus a read-only `GET /api/health`), and Vercel. Fewer moving parts make the behaviour easy to test and the code easy to read.
