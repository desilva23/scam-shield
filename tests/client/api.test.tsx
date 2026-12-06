import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { analyzeText, ApiError, useApiCall } from "@/lib/client/api";
import { assessWithRules } from "@/lib/ai/assess";
import type { AnalyzeRequest } from "@/lib/contracts";
import { bodyOf, json } from "../support/fetch";

const fetcherReturning = (response: Response | Promise<Response>) =>
  vi.fn<typeof fetch>(() => Promise.resolve(response));

const request: AnalyzeRequest = { text: "Share the OTP now", kind: "auto" };
const reply = { source: "rules", notice: "ai-off", data: assessWithRules(request) };

describe("analyzeText", () => {
  it("posts the request as JSON and returns the validated reply", async () => {
    const fetcher = fetcherReturning(json(reply));
    await expect(analyzeText(request, { fetcher })).resolves.toEqual(reply);
    const [path, init] = fetcher.mock.calls[0] ?? [];
    expect(path).toBe("/api/analyze");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toEqual({ "content-type": "application/json" });
    expect(bodyOf(init)).toEqual(request);
  });

  it("uses the global fetch by default", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve(json(reply))),
    );
    await expect(analyzeText(request)).resolves.toEqual(reply);
  });
});

describe("failures", () => {
  const codeOf = (promise: Promise<unknown>) =>
    promise.catch((error: unknown) => error instanceof ApiError && error.code);

  it("map the server's error code, or INTERNAL when there isn't one", async () => {
    const limited = fetcherReturning(json({ error: "RATE_LIMITED" }, 429));
    expect(await codeOf(analyzeText(request, { fetcher: limited }))).toBe("RATE_LIMITED");
    const broken = fetcherReturning(new Response("oops", { status: 500 }));
    expect(await codeOf(analyzeText(request, { fetcher: broken }))).toBe("INTERNAL");
  });

  it("reject a reply that doesn't match the schema, such as a score over 100", async () => {
    const tampered = { ...reply, data: { ...reply.data, score: 140 } };
    const fetcher = fetcherReturning(json(tampered));
    expect(await codeOf(analyzeText(request, { fetcher }))).toBe("RESPONSE_INVALID");
  });

  it("tell timeouts, cancellations and network failures apart", async () => {
    const timeout = vi.fn<typeof fetch>(() =>
      Promise.reject(new DOMException("slow", "TimeoutError")),
    );
    expect(await codeOf(analyzeText(request, { fetcher: timeout }))).toBe("TIMEOUT");
    const controller = new AbortController();
    controller.abort();
    const aborted = vi.fn<typeof fetch>(() =>
      Promise.reject(new DOMException("stop", "AbortError")),
    );
    expect(
      await codeOf(analyzeText(request, { fetcher: aborted, signal: controller.signal })),
    ).toBe("CANCELLED");
    const offline = vi.fn<typeof fetch>(() => Promise.reject(new TypeError("Failed to fetch")));
    expect(await codeOf(analyzeText(request, { fetcher: offline }))).toBe("NETWORK");
  });
});

describe("useApiCall", () => {
  it("tracks loading, success and errors, keeping the last good result", async () => {
    const call = vi.fn<(input: string) => Promise<string>>();
    call
      .mockResolvedValueOnce("first")
      .mockRejectedValueOnce(new ApiError("RATE_LIMITED"))
      .mockRejectedValueOnce(new Error("odd"));
    const { result } = renderHook(() => useApiCall(call));
    expect(result.current.status).toBe("idle");
    await act(() => result.current.run("a"));
    expect(result.current).toMatchObject({ status: "done", data: "first", loading: false });
    await act(() => result.current.run("b"));
    expect(result.current).toMatchObject({
      status: "error",
      data: "first",
      error: "RATE_LIMITED",
    });
    await act(() => result.current.run("c"));
    expect(result.current.error).toBe("INTERNAL");
    act(() => result.current.reset());
    expect(result.current.status).toBe("idle");
  });

  it("cancels the call in flight when a new one starts, and ignores the cancellation", async () => {
    const signals: AbortSignal[] = [];
    const call = vi.fn((input: string, { signal }: { signal?: AbortSignal }) => {
      if (signal) signals.push(signal);
      return input === "slow"
        ? new Promise<string>((_, reject) =>
            signal?.addEventListener("abort", () => reject(new ApiError("CANCELLED"))),
          )
        : Promise.resolve(input);
    });
    const { result, unmount } = renderHook(() => useApiCall(call));
    let slow: Promise<string | null> = Promise.resolve(null);
    act(() => {
      slow = result.current.run("slow");
    });
    expect(result.current.loading).toBe(true);
    await act(() => result.current.run("fast"));
    await expect(slow).resolves.toBeNull();
    expect(signals[0]?.aborted).toBe(true);
    await waitFor(() => expect(result.current.data).toBe("fast"));
    act(() => {
      void result.current.run("slow");
    });
    unmount();
    expect(signals[2]?.aborted).toBe(true);
  });
});
