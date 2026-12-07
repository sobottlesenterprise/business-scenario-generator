export type Level = "JC" | "LCO" | "LCH";
export type Length = "short" | "medium" | "long";
export type Difficulty = "Easy" | "Medium" | "Hard";

export const LEVEL_LABELS: Record<Level, string> = {
  JC: "Junior Cycle",
  LCO: "Leaving Cert Ordinary",
  LCH: "Leaving Cert Higher",
};

export const LENGTH_LABELS: Record<Length, string> = {
  short: "Short (5-min starter)",
  medium: "Medium (class task)",
  long: "Long (exam-style ABQ)",
};

export interface Settings {
  level: Level;
  topic: string; // topic id
  length: Length;
  questionCount: number; // 3–8
  twist: string;
  mode: "auto" | "offline";
}

export type VarKind = "money" | "int" | "pct" | "ratio" | "text" | "months";

export interface Var {
  value: number | string;
  kind: VarKind;
  /** Locked values are never changed by "New numbers only" (names, places, calculated results are recomputed instead). */
  locked?: boolean;
}

export type Vars = Record<string, Var>;

export interface Question {
  id: string;
  text: string; // template, may contain {{placeholders}}
  marks: number;
  difficulty: Difficulty;
}

export interface MarkingEntry {
  questionId: string;
  answer: string; // template
}

export interface KeyTerm {
  term: string;
  definition: string;
}

export interface DataTable {
  title: string;
  headers: string[]; // templates
  /** hide: column indexes left blank on the student copy (cells students must calculate). */
  rows: { cells: string[]; bold?: boolean; hide?: number[] }[];
}

/** Where numbers come from: a deterministic calculation engine, rerun on "New numbers only". */
export interface CalcSpec {
  engine: "breakEven" | "cashFlow" | "ratios" | "averageClause";
  seed: number;
  params?: Record<string, number | string>;
}

export interface Scenario {
  id: string;
  createdAt: string;
  source: "ai" | "offline";
  settings: Settings;
  topicName: string;
  title: string;
  business: { name: string; type: string; location: string };
  scenario: string; // template; paragraphs separated by blank lines
  tables: DataTable[];
  questions: Question[];
  markingScheme: MarkingEntry[];
  keyTerms: KeyTerm[];
  vars: Vars;
  calc?: CalcSpec;
  /** Ids of questions whose answers are calculated in code (shown with a "calculated" badge). */
  calcQuestionIds?: string[];
  /** Ranges for template figures so "New numbers only" can redraw them (offline bank). */
  figureRanges?: Record<string, { min: number; max: number; step: number }>;
  /** Template id for offline scenarios (used to recompute derived figures). */
  templateId?: string;
}
