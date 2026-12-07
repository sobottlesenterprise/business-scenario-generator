import type { CalcQuestion } from "./calc/types";
import { DIFFICULTY_ORDER, marksFor } from "./marks";
import { uid } from "./rng";
import { TOPIC_BY_ID } from "./topics";
import type { CalcSpec, DataTable, Difficulty, KeyTerm, Level, Scenario, Settings, Vars } from "./types";

export interface PlainQuestion {
  text: string;
  answer: string;
  difficulty: Difficulty;
  marks?: number;
}

/** How many questions come from the calculation engine: about 60%, at least 2 where available. */
export function selectCalcQuestions(all: CalcQuestion[], level: Level, total: number): CalcQuestion[] {
  const eligible = all.filter((q) => q.levels.includes(level));
  const k = Math.min(eligible.length, total, Math.max(2, Math.round(total * 0.6)));
  return eligible.slice(0, k);
}

export function assembleScenario(input: {
  settings: Settings;
  source: Scenario["source"];
  title: string;
  business: Scenario["business"];
  scenario: string;
  tables: DataTable[];
  calcQuestions: CalcQuestion[];
  otherQuestions: PlainQuestion[];
  keyTerms: KeyTerm[];
  vars: Vars;
  calc?: CalcSpec;
  templateId?: string;
  figureRanges?: Scenario["figureRanges"];
}): Scenario {
  const { settings } = input;
  type Q = PlainQuestion & { calc: boolean };
  const merged: Q[] = [
    ...input.calcQuestions.map((q) => ({ text: q.text, answer: q.answer, difficulty: q.difficulty, calc: true })),
    ...input.otherQuestions.map((q) => ({ ...q, calc: false })),
  ];
  // Stable sort: easiest first, keeping calculation questions in their logical order.
  const ordered = merged
    .map((q, i) => ({ q, i }))
    .sort((a, b) => DIFFICULTY_ORDER[a.q.difficulty] - DIFFICULTY_ORDER[b.q.difficulty] || a.i - b.i)
    .map((x) => x.q);

  const questions = ordered.map((q, i) => ({
    id: `q${i + 1}`,
    text: q.text,
    difficulty: q.difficulty,
    marks: marksFor(settings.level, settings.length, q.difficulty),
  }));
  return {
    id: uid(),
    createdAt: new Date().toISOString(),
    source: input.source,
    settings,
    topicName: TOPIC_BY_ID[settings.topic]?.name ?? settings.topic,
    title: input.title,
    business: input.business,
    scenario: input.scenario,
    tables: input.tables,
    questions,
    markingScheme: ordered.map((q, i) => ({ questionId: `q${i + 1}`, answer: q.answer })),
    keyTerms: input.keyTerms,
    vars: input.vars,
    calc: input.calc,
    calcQuestionIds: ordered.flatMap((q, i) => (q.calc ? [`q${i + 1}`] : [])),
    templateId: input.templateId,
    figureRanges: input.figureRanges,
  };
}

export function keyTermCount(length: Settings["length"]): number {
  return length === "short" ? 4 : length === "medium" ? 6 : 8;
}

export function totalMarks(s: Scenario): number {
  return s.questions.reduce((a, q) => a + (Number(q.marks) || 0), 0);
}
