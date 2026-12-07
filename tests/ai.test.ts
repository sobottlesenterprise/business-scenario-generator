import { describe, expect, it } from "vitest";
import { DEFAULT_MODEL, GenerationError, generateWithAI, type MessagesClient } from "@/lib/ai/generate";
import { validateAiScenario } from "@/lib/ai/schema";
import { buildUserPrompt } from "@/lib/ai/prompt";
import { breakEven } from "@/lib/calc/breakEven";
import { fill, unresolved } from "@/lib/template";
import { TOPIC_BY_ID } from "@/lib/topics";
import type { Settings } from "@/lib/types";

function fakeClient(replies: (string | { stop_reason: string })[]) {
  const calls: any[] = [];
  const client: MessagesClient = {
    beta: {
      messages: {
        create: async (params: any) => {
          calls.push(params);
          const r = replies[Math.min(calls.length - 1, replies.length - 1)];
          if (typeof r === "string") return { stop_reason: "end_turn", content: [{ type: "text", text: r }] };
          return { stop_reason: r.stop_reason, content: [] };
        },
      },
    },
  };
  return { client, calls };
}

function aiReply(nQuestions: number, extra: Partial<Record<string, unknown>> = {}) {
  return JSON.stringify({
    title: "Brewing success in Kinsale",
    business: { name: "Harbour Beans", type: "Coffee shop", location: "Kinsale, Co. Cork" },
    labels: { unit: "bags of coffee", equipment: "a new espresso machine", grant: "LEO priming grant", asset: "" },
    scenario:
      "Saoirse Daly opened Harbour Beans on the main street in Kinsale after borrowing {{x_loan}} from the credit union. The café quickly became popular with tourists and locals, and Saoirse now employs four staff. She is considering opening a second outlet in Cork city.",
    figures: [{ key: "x_loan", value: 25000, kind: "money" }],
    questions: Array.from({ length: nQuestions }, (_, i) => ({
      text: `Question ${i + 1} about {{business}}?`,
      marks: 10,
      difficulty: ["Easy", "Medium", "Hard"][i % 3],
    })),
    markingScheme: Array.from({ length: nQuestions }, (_, i) => ({ question: i + 1, answer: `Answer ${i + 1}, mentioning the loan of {{x_loan}}.` })),
    keyTerms: [
      { term: "Entrepreneur", definition: "A person who takes a risk to set up a business." },
      { term: "Enterprise", definition: "Taking the initiative." },
      { term: "Risk", definition: "The chance of loss." },
      { term: "Innovation", definition: "New ideas put into practice." },
    ],
    ...extra,
  });
}

const base: Settings = { level: "LCH", topic: "entrepreneurship", length: "medium", questionCount: 5, twist: "set in a Cork coffee shop", mode: "auto" };

describe("AI generation (mocked Claude)", () => {
  it("sends a structured-output request to the Sonnet model and builds a scenario", async () => {
    const { client, calls } = fakeClient([aiReply(5)]);
    const s = await generateWithAI(base, { client });
    expect(calls).toHaveLength(1);
    const p = calls[0];
    expect(p.model).toBe(DEFAULT_MODEL);
    expect(DEFAULT_MODEL).toMatch(/^claude-sonnet/);
    expect(p.output_config.format.type).toBe("json_schema");
    expect(p.fallbacks).toBe("default");
    expect(p.messages[0].content).toContain("Cork coffee shop");
    expect(s.source).toBe("ai");
    expect(s.questions).toHaveLength(5);
    expect(s.questions.map((q) => q.marks)).toEqual([5, 5, 10, 10, 15]); // marks normalised to the medium table, sorted easy→hard
    expect(fill(s.scenario, s.vars)).toContain("€25,000");
    expect(fill(s.questions[0].text, s.vars)).toContain("Harbour Beans");
  });

  it("numeric topics: numbers come from code, the AI only writes words", async () => {
    const settings: Settings = { ...base, topic: "break-even", questionCount: 6 };
    // 6 questions at LCH → 4 calculation questions from the engine, 2 written by the AI
    const reply = aiReply(2, {
      scenario: "Harbour Beans sells {{be_unit}} at {{be_price}} each. Fixed costs are {{be_fixed}} a year and the owner forecasts sales of {{be_forecast}}. See the information below.",
      figures: [],
      markingScheme: [{ question: 1, answer: "A" }, { question: 2, answer: "B" }],
    });
    const { client, calls } = fakeClient([reply]);
    const s = await generateWithAI(settings, { client, seed: 2024 });
    expect(calls[0].messages[0].content).toMatch(/\{\{be_price\}\} = €/);
    expect(s.questions).toHaveLength(6);
    expect(s.calcQuestionIds).toHaveLength(4);
    expect(s.vars.be_unit.value).toBe("bags of coffee"); // AI label applied to the table
    const engine = breakEven(2024, s.calc!.params);
    expect(s.vars.be_bep.value).toBe(engine.vars.be_bep.value);
    const allText = [s.scenario, ...s.questions.map((q) => q.text), ...s.markingScheme.map((m) => m.answer)];
    for (const t of allText) expect(unresolved(t, s.vars)).toEqual([]);
  });

  it("retries once with the validation errors, then succeeds", async () => {
    const { client, calls } = fakeClient([aiReply(3), aiReply(5)]);
    const s = await generateWithAI(base, { client });
    expect(calls).toHaveLength(2);
    expect(calls[1].messages[0].content).toContain("Expected exactly 5 questions but got 3");
    expect(s.questions).toHaveLength(5);
  });

  it("gives up after two invalid responses", async () => {
    const { client } = fakeClient(["not json", "still not json"]);
    await expect(generateWithAI(base, { client })).rejects.toBeInstanceOf(GenerationError);
  });

  it("reports a refusal clearly", async () => {
    const { client } = fakeClient([{ stop_reason: "refusal" }]);
    await expect(generateWithAI(base, { client })).rejects.toThrow(/declined/);
  });
});

describe("AI response validation", () => {
  it("rejects unknown placeholders and missing answers", () => {
    const bad = JSON.parse(aiReply(3));
    bad.scenario += " She owes {{x_debt}}.";
    bad.markingScheme.pop();
    const v = validateAiScenario(JSON.stringify(bad), 3, {});
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.errors.join(" ")).toContain("{{x_debt}}");
      expect(v.errors.join(" ")).toContain("no answer for question 3");
    }
  });
  it("rejects attempts to redefine calculated figures", () => {
    const r = breakEven(1);
    const bad = JSON.parse(aiReply(2));
    bad.figures.push({ key: "x_ok", value: 1, kind: "int" });
    bad.figures.push({ key: "be_price", value: 1, kind: "money" });
    const v = validateAiScenario(JSON.stringify(bad), 2, r.vars);
    expect(v.ok).toBe(false);
  });
  it("prompt lists the fixed figures and the calculation questions", () => {
    const r = breakEven(1);
    const prompt = buildUserPrompt({
      settings: { ...base, topic: "break-even" },
      topic: TOPIC_BY_ID["break-even"],
      writtenQuestions: 2,
      calc: { result: r, selected: r.questions.slice(0, 3) },
    });
    expect(prompt).toContain("{{be_fixed}}");
    expect(prompt).toContain("do NOT repeat them");
    expect(prompt).toContain("Write exactly 2 further written");
  });
});
