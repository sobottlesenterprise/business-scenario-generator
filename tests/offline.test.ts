import { describe, expect, it } from "vitest";
import { totalMarks } from "@/lib/build";
import { marksFor } from "@/lib/marks";
import { generateOffline, templatesForTopic } from "@/lib/offline/generate";
import { TEMPLATES } from "@/lib/offline/templates";
import { rerollNumbers } from "@/lib/reroll";
import { fill, unresolved } from "@/lib/template";
import { TOPICS } from "@/lib/topics";
import type { Level, Length, Scenario, Settings } from "@/lib/types";

const LEVELS: Level[] = ["JC", "LCO", "LCH"];
const LENGTHS: Length[] = ["short", "medium", "long"];
const COUNTS = [3, 4, 5, 6, 7, 8];

function allTemplatesOf(s: Scenario): string[] {
  return [
    s.title,
    s.scenario,
    ...s.questions.map((q) => q.text),
    ...s.markingScheme.map((m) => m.answer),
    ...s.tables.flatMap((t) => [t.title, ...t.headers, ...t.rows.flatMap((r) => r.cells)]),
  ];
}

describe("offline bank", () => {
  it("has about 20 scenarios and covers every topic", () => {
    expect(TEMPLATES.length).toBeGreaterThanOrEqual(20);
    for (const t of TOPICS) expect(templatesForTopic(t.id).length, t.name).toBeGreaterThan(0);
    expect(new Set(TEMPLATES.map((t) => t.id)).size).toBe(TEMPLATES.length);
  });

  const combos = TOPICS.flatMap((t) => LEVELS.flatMap((level) => LENGTHS.flatMap((length) => COUNTS.map((n) => ({ topic: t.id, level, length, n })))));
  it(`generates a valid scenario for all ${combos.length} topic × level × length × count combinations`, () => {
    let seed = 1;
    for (const c of combos) {
      const settings: Settings = { topic: c.topic, level: c.level, length: c.length, questionCount: c.n, twist: "", mode: "offline" };
      for (let rep = 0; rep < 2; rep++) {
        const { scenario: s } = generateOffline(settings, seed++);
        const label = `${c.topic}/${c.level}/${c.length}/${c.n}`;
        expect(s.questions.length, label).toBe(c.n);
        expect(s.markingScheme.length, label).toBe(c.n);
        expect(new Set(s.questions.map((q) => q.text)).size, `${label} duplicate questions`).toBe(c.n);
        for (const q of s.questions) expect(q.marks).toBe(marksFor(c.level, c.length, q.difficulty));
        // Sorted easiest first
        const order = { Easy: 0, Medium: 1, Hard: 2 };
        const diffs = s.questions.map((q) => order[q.difficulty]);
        expect(diffs, label).toEqual([...diffs].sort((a, b) => a - b));
        // Every placeholder resolves
        for (const t of allTemplatesOf(s)) expect(unresolved(t, s.vars), `${label}: ${t.slice(0, 60)}`).toEqual([]);
        expect(s.keyTerms.length).toBeGreaterThanOrEqual(4);
        expect(s.scenario.length).toBeGreaterThan(100);
        expect(totalMarks(s)).toBeGreaterThan(0);
        // Paragraph count follows the length setting
        const paras = s.scenario.split("\n\n").length;
        if (c.length === "short") expect(paras).toBe(1);
        if (c.length === "medium") expect(paras).toBe(2);
      }
    }
  });

  it("level-restricted questions only appear at the right level", () => {
    for (let seed = 1; seed < 40; seed++) {
      const { scenario } = generateOffline({ topic: "break-even", level: "JC", length: "long", questionCount: 8, twist: "", mode: "offline" }, seed);
      expect(scenario.questions.some((q) => q.text.includes("reduces its selling price"))).toBe(false); // HL-only
    }
  });

  it("uses the custom twist for place and business type", () => {
    const { scenario, notice } = generateOffline({ topic: "entrepreneurship", level: "LCH", length: "medium", questionCount: 5, twist: "set in a Cork coffee shop", mode: "offline" }, 3);
    expect(scenario.templateId).toBe("ent-coffee-roastery");
    expect(scenario.business.location).toContain("Cork");
    expect(notice).toMatch(/location/);
  });

  it("numeric scenarios mark calculation questions", () => {
    const { scenario } = generateOffline({ topic: "cash-flow", level: "LCH", length: "long", questionCount: 6, twist: "", mode: "offline" }, 11);
    expect(scenario.calcQuestionIds!.length).toBeGreaterThanOrEqual(3);
    expect(scenario.tables.length).toBe(1);
  });
});

describe("New numbers only", () => {
  it("changes figures and recalculates answers, keeping the words", () => {
    const { scenario: s } = generateOffline({ topic: "break-even", level: "LCH", length: "long", questionCount: 7, twist: "", mode: "offline" }, 99);
    const r = rerollNumbers(s, 12345);
    expect(r.scenario).toBe(s.scenario);
    expect(r.questions).toEqual(s.questions);
    expect(r.vars.p1).toEqual(s.vars.p1);
    expect(r.vars.business).toEqual(s.vars.business);
    expect(r.vars.be_fixed.value).not.toEqual(s.vars.be_fixed.value);
    // New answer is still arithmetically right
    const v = r.vars;
    expect(Number(v.be_bep.value)).toBe(Math.round((Number(v.be_fixed.value) * 100) / Math.round(Number(v.be_contribution.value) * 100)));
    expect(fill(r.markingScheme[0].answer, r.vars)).not.toContain("{{");
  });

  it("redraws template figures within their ranges", () => {
    const { scenario: s } = generateOffline({ topic: "sources-of-finance", level: "LCO", length: "long", questionCount: 5, twist: "", mode: "offline" }, 5);
    for (let seed = 1; seed < 30; seed++) {
      const r = rerollNumbers(s, seed);
      const b = Number(r.vars.building.value);
      expect(b).toBeGreaterThanOrEqual(300000);
      expect(b).toBeLessThanOrEqual(600000);
      expect(b % 10000).toBe(0);
    }
  });

  it("rescales free (AI) figures to nice round numbers", () => {
    const { scenario: s } = generateOffline({ topic: "hrm", level: "LCO", length: "short", questionCount: 3, twist: "", mode: "offline" }, 5);
    const withAiVar: Scenario = { ...s, figureRanges: {}, vars: { ...s.vars, x_loan: { value: 25000, kind: "money" } } };
    const r = rerollNumbers(withAiVar, 8);
    const x = Number(r.vars.x_loan.value);
    expect(x).toBeGreaterThanOrEqual(18000);
    expect(x).toBeLessThanOrEqual(33000);
    expect(x % 500).toBe(0);
  });
});
