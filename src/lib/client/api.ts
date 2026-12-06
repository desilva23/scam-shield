"use client";

// The only way the browser talks to the API. Each endpoint gets one typed
// function: a wrong request fails to compile, and a reply that doesn't match
// the endpoint's schema is rejected here as well as checked on the server.

import { useCallback, useEffect, useRef, useState } from "react";
import type * as z from "../zod";
import { ApiErrorBodySchema, type ApiErrorCode } from "../api-errors";
import { AnalysisReplySchema, type Analysis, type AnalyzeRequest, type Reply } from "../contracts";

/** Longer than the server's two Gemini attempts, so the server's own answer arrives first. */
const CLIENT_TIMEOUT_MS = 30_000;

export class ApiError extends Error {
  readonly code: ApiErrorCode;

  constructor(code: ApiErrorCode) {
    // The code is the message; API_ERROR_MESSAGES words it for the reader.
    super(code);
    this.name = "ApiError";
    this.code = code;
  }
}

export interface RequestOptions {
  /** Aborts the request when the caller no longer needs it. */
  signal?: AbortSignal;
  /** Injected by tests; the global fetch otherwise. */
  fetcher?: typeof fetch;
}

function failureCode(error: unknown, signal: AbortSignal | undefined): ApiErrorCode {
  if (error instanceof ApiError) return error.code;
  if (error instanceof DOMException && error.name === "TimeoutError") return "TIMEOUT";
  if (signal?.aborted) return "CANCELLED";
  return "NETWORK";
}

async function postJson<S extends z.ZodMiniType>(
  path: string,
  body: unknown,
  schema: S,
  { signal, fetcher = fetch }: RequestOptions = {},
): Promise<z.infer<S>> {
  const timeout = AbortSignal.timeout(CLIENT_TIMEOUT_MS);
  try {
    const response = await fetcher(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const failure = ApiErrorBodySchema.safeParse(data);
      throw new ApiError(failure.success ? failure.data.error : "INTERNAL");
    }
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new ApiError("RESPONSE_INVALID");
    return parsed.data;
  } catch (error) {
    throw new ApiError(failureCode(error, signal));
  }
}

// --- The endpoint, typed by its own schemas ---------------------------------

/** Checks pasted text for scam signals. A wrong request body fails to compile. */
export function analyzeText(
  input: AnalyzeRequest,
  options?: RequestOptions,
): Promise<Reply<Analysis>> {
  return postJson("/api/analyze", input, AnalysisReplySchema, options);
}

// --- Calling an endpoint from a component -----------------------------------

type CallStatus = "idle" | "loading" | "done" | "error";

interface CallState<O> {
  status: CallStatus;
  data?: O;
  error?: ApiErrorCode;
}

/**
 * Runs one endpoint function with loading and error state. A new run cancels
 * the one in flight, and unmounting cancels it too, so a slow old answer can
 * never overwrite a newer one. The last good result survives a failed retry.
 * Pass a module-level endpoint function, so `run` stays stable.
 */
export function useApiCall<I, O>(call: (input: I, options: RequestOptions) => Promise<O>) {
  const [state, setState] = useState<CallState<O>>({ status: "idle" });
  const inFlight = useRef<AbortController | null>(null);

  useEffect(() => {
    const pending = inFlight;
    return () => {
      pending.current?.abort();
    };
  }, []);

  const run = useCallback(
    async (input: I): Promise<O | null> => {
      inFlight.current?.abort();
      const controller = new AbortController();
      inFlight.current = controller;
      setState((previous) => ({ status: "loading", data: previous.data }));
      try {
        const data = await call(input, { signal: controller.signal });
        setState({ status: "done", data });
        return data;
      } catch (error) {
        const code = error instanceof ApiError ? error.code : "INTERNAL";
        if (code !== "CANCELLED") {
          setState((previous) => ({ status: "error", error: code, data: previous.data }));
        }
        return null;
      }
    },
    [call],
  );

  const reset = useCallback(() => {
    inFlight.current?.abort();
    setState({ status: "idle" });
  }, []);

  return { ...state, loading: state.status === "loading", run, reset };
}
