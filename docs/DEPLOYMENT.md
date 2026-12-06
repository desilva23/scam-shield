# Deployment

Scam Shield deploys to **Vercel** from GitHub: every push to `main` builds and goes live. Functions run in Mumbai (`bom1`, set in `vercel.json`), close to the people it's for.

## Environment variables

| Variable | Needed? | Effect |
| --- | --- | --- |
| `GEMINI_API_KEY` | Optional | Turns on Gemini explanations. Without it, every check comes from the rule engine, labelled as such |
| `GEMINI_MODEL` | Optional | Overrides the main model, `gemini-3.5-flash`. `gemini-3.5-flash-lite` is always the fallback when the main model is out of quota |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Recommended | Set by Vercel's Upstash integration; shares the rate limit and cache across instances |
| `TRUSTED_PROXY_HOPS` | No | Leave unset on Vercel (1 is correct) |

Values are entered in Vercel → Project → Settings → Environment Variables, for Production and Preview. They are never committed.

## Connect Upstash Redis

1. Vercel → the project → **Storage** → **Create Database** → **Upstash for Redis**.
2. Free plan, region Mumbai (ap-south-1), then **Create**.
3. **Connect Project**, tick Production and Preview, then **Connect**.
4. Redeploy, because new variables reach only new deployments.

Without Redis the app still works; each server instance then keeps its own rate limit and cache in memory.

## Checks after a deploy

```bash
curl -s https://<live>/api/health   # {"ok":true,"ai":"gemini"} when the key is set
curl -sI https://<live>/ | grep -iE "content-security|strict-transport|permissions-policy"
curl -s -X POST https://<live>/api/analyze -H "content-type: application/json" \
  -d '{"text":"Share the OTP now","kind":"auto"}' | head -c 200
```

The second command's reply starts with `{"source":"ai"` when Gemini is on, or `{"source":"rules","notice":"ai-off"` when it isn't.
