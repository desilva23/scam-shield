import { assessWithGemini, assessWithRules } from "@/lib/ai/assess";
import { AnalysisSchema, AnalyzeRequestSchema } from "@/lib/contracts";
import { aiRoute } from "@/lib/server/ai-route";

/** POST /api/analyze: the only endpoint. Guarded, validated and cached by `aiRoute`. */
export const POST = aiRoute({
  name: "analyze",
  input: AnalyzeRequestSchema,
  output: AnalysisSchema,
  run: assessWithGemini,
  fallback: assessWithRules,
});
