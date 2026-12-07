import { z } from "zod";
import type { Vars } from "../types";
import { placeholders } from "../template";

/** JSON schema sent to Claude (structured outputs) – the model's reply must match it. */
export const AI_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "business", "labels", "scenario", "figures", "questions", "markingScheme", "keyTerms"],
  properties: {
    labels: {
      type: "object",
      additionalProperties: false,
      description: "Short wording for the calculation tables. Use an empty string for any that do not apply.",
      required: ["unit", "equipment", "grant", "asset"],
      properties: {
        unit: { type: "string", description: "Plural name of one unit of output, e.g. 'candles' or 'lessons'" },
        equipment: { type: "string", description: "The capital item bought in the cash flow, e.g. 'a new delivery van'" },
        grant: { type: "string", description: "Name of the once-off receipt in the cash flow, e.g. 'LEO grant'" },
        asset: { type: "string", description: "What is insured, e.g. 'shop premises and stock'" },
      },
    },
    title: { type: "string", description: "Short, engaging title for the case study" },
    business: {
      type: "object",
      additionalProperties: false,
      required: ["name", "type", "location"],
      properties: {
        name: { type: "string" },
        type: { type: "string" },
        location: { type: "string", description: "Town and county, e.g. 'Kinsale, Co. Cork'" },
      },
    },
    scenario: { type: "string", description: "The case study text. Paragraphs separated by a blank line. Figures only as {{placeholders}}." },
    figures: {
      type: "array",
      description: "Every extra figure you invented, referenced in the text as {{key}}",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["key", "value", "kind"],
        properties: {
          key: { type: "string", description: "snake_case, starting with x_, e.g. x_loan" },
          value: { type: "number" },
          kind: { type: "string", enum: ["money", "int", "pct"] },
        },
      },
    },
    questions: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["text", "marks", "difficulty"],
        properties: {
          text: { type: "string" },
          marks: { type: "integer" },
          difficulty: { type: "string", enum: ["Easy", "Medium", "Hard"] },
        },
      },
    },
    markingScheme: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "answer"],
        properties: {
          question: { type: "integer", description: "1-based number of the question this answers" },
          answer: { type: "string" },
        },
      },
    },
    keyTerms: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["term", "definition"],
        properties: { term: { type: "string" }, definition: { type: "string" } },
      },
    },
  },
} as const;

const nonEmpty = z.string().trim().min(1);

export const AiScenarioSchema = z.object({
  title: nonEmpty.max(140),
  business: z.object({ name: nonEmpty.max(100), type: nonEmpty.max(100), location: nonEmpty.max(100) }),
  labels: z.object({ unit: z.string().max(60), equipment: z.string().max(80), grant: z.string().max(60), asset: z.string().max(80) }),
  scenario: z.string().trim().min(80),
  figures: z.array(
    z.object({
      key: z.string().regex(/^x_[a-z0-9_]{1,30}$/, "figure keys must look like x_loan"),
      value: z.number().finite(),
      kind: z.enum(["money", "int", "pct"]),
    }),
  ),
  questions: z.array(z.object({ text: nonEmpty, marks: z.number().int(), difficulty: z.enum(["Easy", "Medium", "Hard"]) })),
  markingScheme: z.array(z.object({ question: z.number().int(), answer: nonEmpty })),
  keyTerms: z.array(z.object({ term: nonEmpty, definition: nonEmpty })).min(3).max(12),
});

export type AiScenario = z.infer<typeof AiScenarioSchema>;

export interface ValidationOk {
  ok: true;
  data: AiScenario;
}
export interface ValidationFail {
  ok: false;
  errors: string[];
}

/**
 * Parse and check the model's JSON. Beyond the schema we check that:
 * - exactly `expectedQuestions` questions were written, each with one marking-scheme entry;
 * - every {{placeholder}} refers to a known figure (engine figure or one the model declared);
 * - the model didn't redefine an engine figure.
 */
export function validateAiScenario(raw: string, expectedQuestions: number, engineVars: Vars): ValidationOk | ValidationFail {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { ok: false, errors: ["Response was not valid JSON."] };
  }
  const parsed = AiScenarioSchema.safeParse(json);
  if (!parsed.success) {
    return { ok: false, errors: parsed.error.issues.slice(0, 8).map((i) => `${i.path.join(".") || "root"}: ${i.message}`) };
  }
  const d = parsed.data;
  const errors: string[] = [];
  if (d.questions.length !== expectedQuestions) errors.push(`Expected exactly ${expectedQuestions} questions but got ${d.questions.length}.`);
  const answered = new Set(d.markingScheme.map((m) => m.question));
  for (let i = 1; i <= d.questions.length; i++) if (!answered.has(i)) errors.push(`markingScheme has no answer for question ${i}.`);
  for (const m of d.markingScheme) if (m.question < 1 || m.question > d.questions.length) errors.push(`markingScheme refers to question ${m.question}, which does not exist.`);

  const known = new Set([...Object.keys(engineVars), ...d.figures.map((f) => f.key), "business"]);
  const dup = d.figures.filter((f) => engineVars[f.key]);
  if (dup.length) errors.push(`Do not redefine the given figures: ${dup.map((f) => f.key).join(", ")}.`);
  const texts = [d.title, d.scenario, ...d.questions.map((q) => q.text), ...d.markingScheme.map((m) => m.answer)];
  const unknown = [...new Set(texts.flatMap(placeholders).filter((k) => !known.has(k)))];
  if (unknown.length) errors.push(`Unknown placeholders: ${unknown.map((k) => `{{${k}}}`).join(", ")}. Declare them in "figures" or remove them.`);

  return errors.length ? { ok: false, errors } : { ok: true, data: d };
}
