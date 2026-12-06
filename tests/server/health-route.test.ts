import { describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/health/route";

describe("GET /api/health", () => {
  it("says whether Gemini is configured, without revealing the key", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    const response = GET();
    expect(await response.json()).toEqual({ ok: true, ai: "gemini" });
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    vi.stubEnv("GEMINI_API_KEY", "");
    expect(await GET().json()).toEqual({ ok: true, ai: null });
  });
});
