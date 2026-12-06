import { beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/analyze/route";
import { AnalysisReplySchema } from "@/lib/contracts";

function post(body: unknown, ip: string) {
  return new Request("http://localhost/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("POST /api/analyze", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "");
  });

  it("answers from the rule engine when no Gemini key is set, in the shape the browser expects", async () => {
    const response = await POST(post({ text: "Share the OTP now", kind: "auto" }, "198.51.100.1"));
    expect(response.status).toBe(200);
    const reply = AnalysisReplySchema.parse(await response.json());
    expect(reply).toMatchObject({ source: "rules", notice: "ai-off", data: { level: "high" } });
  });

  it("rejects empty and over-long text", async () => {
    expect((await POST(post({ text: "   ", kind: "auto" }, "198.51.100.2"))).status).toBe(400);
    const long = { text: "a".repeat(5001), kind: "auto" };
    expect((await POST(post(long, "198.51.100.2"))).status).toBe(400);
  });
});
