import "server-only";
import {
  ModelOpinionSchema,
  type Analysis,
  type AnalyzeRequest,
  type ModelOpinion,
} from "../contracts";
import { analyzeContent, type RuleFindings } from "../domain/analyze";
import { buildAnalysis } from "../domain/verdict";
import { AiResponseError } from "./errors";
import { geminiJson } from "./gemini";
import { fitToSchema, responseSchemas } from "./json-schema";
import { buildPrompt, SYSTEM_PROMPT } from "./prompt";

/** Long enough for a full explanation; short enough that the reader isn't left waiting. */
const AI_TIMEOUT_MS = 12_000;
/** A malformed reply gets one retry. Provider errors and timeouts don't, so slowness can't stack. */
const ATTEMPTS = 2;

const SCHEMAS = responseSchemas(ModelOpinionSchema);

function isMalformedReply(error: unknown): boolean {
  return error instanceof AiResponseError || error instanceof SyntaxError;
}

/** Asks Gemini for its opinion of the findings, as JSON checked against the contract. */
async function askGemini(findings: RuleFindings): Promise<ModelOpinion> {
  let lastError: unknown;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    try {
      const reply = await geminiJson({
        system: SYSTEM_PROMPT,
        prompt: buildPrompt(findings),
        jsonSchema: SCHEMAS.portable,
        signal: AbortSignal.timeout(AI_TIMEOUT_MS),
      });
      const parsed = ModelOpinionSchema.safeParse(fitToSchema(JSON.parse(reply), SCHEMAS.full));
      if (parsed.success) return parsed.data;
      lastError = new AiResponseError("Reply did not match the schema");
    } catch (error) {
      if (!isMalformedReply(error)) throw error;
      lastError = error;
    }
  }
  throw new AiResponseError("Gemini's reply did not match the expected shape", {
    cause: lastError,
  });
}

/** The rule engine's findings, explained and extended by Gemini. */
export async function assessWithGemini(request: AnalyzeRequest): Promise<Analysis> {
  const findings = analyzeContent(request);
  return buildAnalysis(findings, await askGemini(findings));
}

/** The same verdict from the rule engine alone: used when Gemini is off or fails. */
export function assessWithRules(request: AnalyzeRequest): Analysis {
  return buildAnalysis(analyzeContent(request), null);
}
