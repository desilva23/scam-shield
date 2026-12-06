import { ApiError } from "@google/genai";
import type * as GenAi from "@google/genai";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AiProviderError, AiResponseError, AiUnavailableError } from "@/lib/ai/errors";
import { geminiJson } from "@/lib/ai/gemini";

const generateContent = vi.hoisted(() => vi.fn());

vi.mock("@google/genai", async (importOriginal) => ({
  ...(await importOriginal<typeof GenAi>()),
  GoogleGenAI: class {
    models = { generateContent };
  },
}));

const request = {
  system: "rules",
  prompt: "<content>hi</content>",
  jsonSchema: { type: "object" },
  signal: new AbortController().signal,
};

describe("geminiJson", () => {
  beforeEach(() => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.stubEnv("GEMINI_MODEL", "");
    generateContent.mockReset();
  });

  it("asks the configured model for schema-shaped JSON and returns the text", async () => {
    generateContent.mockResolvedValue({ text: '{"ok":true}' });
    await expect(geminiJson(request)).resolves.toBe('{"ok":true}');
    expect(generateContent).toHaveBeenCalledWith(
      expect.objectContaining({
        model: "gemini-3.5-flash",
        contents: request.prompt,
        config: expect.objectContaining({
          systemInstruction: "rules",
          responseMimeType: "application/json",
          responseJsonSchema: request.jsonSchema,
          abortSignal: request.signal,
        }),
      }),
    );
  });

  it("refuses to call without a key", async () => {
    vi.stubEnv("GEMINI_API_KEY", " ");
    await expect(geminiJson(request)).rejects.toBeInstanceOf(AiUnavailableError);
    expect(generateContent).not.toHaveBeenCalled();
  });

  it("treats an empty reply as a malformed answer", async () => {
    generateContent.mockResolvedValue({ text: undefined });
    await expect(geminiJson(request)).rejects.toBeInstanceOf(AiResponseError);
  });

  it("hands the request to the fallback model when the main one is out of quota", async () => {
    generateContent
      .mockRejectedValueOnce(new ApiError({ message: "quota", status: 429 }))
      .mockResolvedValueOnce({ text: "{}" });
    await expect(geminiJson(request)).resolves.toBe("{}");
    expect(generateContent.mock.calls.map(([call]) => (call as { model: string }).model)).toEqual([
      "gemini-3.5-flash",
      "gemini-3.5-flash-lite",
    ]);
  });

  it("turns API failures into provider errors that are safe to log", async () => {
    generateContent.mockRejectedValue(new ApiError({ message: "x".repeat(500), status: 429 }));
    const error: unknown = await geminiJson(request).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(AiProviderError);
    expect(error instanceof AiProviderError && error.status).toBe(429);
    expect(error instanceof Error && error.message.length).toBeLessThanOrEqual(200);
    expect(generateContent).toHaveBeenCalledTimes(2);
  });

  it("doesn't try another model when the request itself was refused", async () => {
    generateContent.mockRejectedValue(new ApiError({ message: "bad schema", status: 400 }));
    await expect(geminiJson(request)).rejects.toBeInstanceOf(AiProviderError);
    expect(generateContent).toHaveBeenCalledTimes(1);
  });

  it("passes other failures, such as a timeout, through unchanged", async () => {
    const timeout = new DOMException("slow", "TimeoutError");
    generateContent.mockRejectedValue(timeout);
    await expect(geminiJson(request)).rejects.toBe(timeout);
  });
});
