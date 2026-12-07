import Anthropic from "@anthropic-ai/sdk";
import { assembleScenario, selectCalcQuestions } from "../build";
import { DEFAULT_PARAMS, runEngine } from "../calc";
import { newSeed } from "../rng";
import { TOPIC_BY_ID } from "../topics";
import type { CalcSpec, Scenario, Settings, Vars } from "../types";
import { buildUserPrompt, SYSTEM_PROMPT } from "./prompt";
import { AI_JSON_SCHEMA, validateAiScenario, type AiScenario } from "./schema";

export const DEFAULT_MODEL = "claude-sonnet-5-5";

/** The part of the SDK client we use – lets tests pass in a fake. */
export interface MessagesClient {
  beta: { messages: { create: (...args: any[]) => Promise<any> } };
}

export class GenerationError extends Error {
  constructor(message: string, public readonly status = 502) {
    super(message);
  }
}

const LABEL_VARS: Record<keyof AiScenario["labels"], { key: string; param: string }> = {
  unit: { key: "be_unit", param: "unit" },
  equipment: { key: "cf_equipment", param: "equipment" },
  grant: { key: "cf_grant_label", param: "grantLabel" },
  asset: { key: "ac_asset", param: "asset" },
};

async function callClaude(client: MessagesClient, model: string, prompt: string): Promise<string> {
  const response = await client.beta.messages.create({
    model,
    max_tokens: 16000,
    // If a safety classifier declines, the API retries on a suitable fallback model inside the same call.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: {
      effort: (process.env.ANTHROPIC_EFFORT as "low" | "medium" | "high" | undefined) ?? "medium",
      format: { type: "json_schema", schema: AI_JSON_SCHEMA },
    },
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: prompt }],
  });
  if (response.stop_reason === "refusal") {
    throw new GenerationError("The AI declined to write this scenario. Try rewording the custom twist.", 422);
  }
  if (response.stop_reason === "max_tokens") {
    throw new GenerationError("The AI response was cut short. Try a shorter length or fewer questions.");
  }
  const text = (response.content as { type: string; text?: string }[])
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("");
  if (!text.trim()) throw new GenerationError("The AI returned an empty response.");
  return text;
}

export async function generateWithAI(
  settings: Settings,
  opts: { client?: MessagesClient; model?: string; seed?: number } = {},
): Promise<Scenario> {
  const topic = TOPIC_BY_ID[settings.topic];
  if (!topic) throw new GenerationError(`Unknown topic: ${settings.topic}`, 400);
  const client: MessagesClient = opts.client ?? (new Anthropic() as unknown as MessagesClient);
  const model = opts.model ?? process.env.ANTHROPIC_MODEL ?? DEFAULT_MODEL;

  // 1. Numbers first – calculated in code.
  let calcSpec: CalcSpec | undefined;
  let calcInfo: Parameters<typeof buildUserPrompt>[0]["calc"];
  let engineVars: Vars = {};
  if (topic.engine) {
    calcSpec = { engine: topic.engine, seed: opts.seed ?? newSeed(), params: { ...DEFAULT_PARAMS[topic.engine] } };
    const result = runEngine(calcSpec);
    const selected = selectCalcQuestions(result.questions, settings.level, settings.questionCount);
    calcInfo = { result, selected };
    engineVars = result.vars;
  }
  const written = settings.questionCount - (calcInfo?.selected.length ?? 0);

  // 2. Words from Claude, validated; one retry with the validation errors.
  let data: AiScenario | undefined;
  let errors: string[] = [];
  for (let attempt = 0; attempt < 2 && !data; attempt++) {
    const prompt = buildUserPrompt({ settings, topic, writtenQuestions: written, calc: calcInfo, retryErrors: errors });
    const raw = await callClaude(client, model, prompt);
    const v = validateAiScenario(raw, written, engineVars);
    if (v.ok) data = v.data;
    else errors = v.errors;
  }
  if (!data) throw new GenerationError(`The AI's scenario failed validation: ${errors.join(" ")}`);

  // 3. Merge: engine figures + AI figures, then apply the AI's labels to the calculation tables.
  const vars: Vars = { ...engineVars, business: { value: data.business.name, kind: "text", locked: true } };
  for (const f of data.figures) vars[f.key] = { value: f.value, kind: f.kind };
  if (calcSpec) {
    for (const [field, { key, param }] of Object.entries(LABEL_VARS)) {
      const label = data.labels[field as keyof AiScenario["labels"]].trim();
      if (label && vars[key]) {
        vars[key] = { ...vars[key], value: label };
        calcSpec.params = { ...calcSpec.params, [param]: label };
      }
    }
  }
  const answers = new Map(data.markingScheme.map((m) => [m.question, m.answer]));

  return assembleScenario({
    settings,
    source: "ai",
    title: data.title,
    business: data.business,
    scenario: data.scenario,
    tables: calcInfo?.result.tables ?? [],
    calcQuestions: calcInfo?.selected ?? [],
    otherQuestions: data.questions.map((q, i) => ({ text: q.text, difficulty: q.difficulty, answer: answers.get(i + 1) ?? "" })),
    keyTerms: data.keyTerms,
    vars,
    calc: calcSpec,
  });
}

export function describeApiError(err: unknown): { message: string; status: number } {
  if (err instanceof GenerationError) return { message: err.message, status: err.status };
  if (err instanceof Anthropic.AuthenticationError) return { message: "The API key was rejected. Check ANTHROPIC_API_KEY.", status: 401 };
  if (err instanceof Anthropic.PermissionDeniedError) return { message: "This API key does not have access to the model.", status: 403 };
  if (err instanceof Anthropic.RateLimitError) return { message: "Too many requests – wait a minute and try again.", status: 429 };
  if (err instanceof Anthropic.BadRequestError) return { message: `The AI request was rejected: ${err.message}`, status: 400 };
  if (err instanceof Anthropic.APIConnectionError) return { message: "Could not reach the AI service (no internet?).", status: 503 };
  if (err instanceof Anthropic.APIError) return { message: `AI service error (${err.status ?? "unknown"}).`, status: 502 };
  return { message: err instanceof Error ? err.message : "Unknown error", status: 500 };
}
