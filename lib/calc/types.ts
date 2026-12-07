import type { DataTable, Difficulty, Level, Vars } from "../types";

export interface CalcQuestion {
  key: string;
  text: string; // template
  answer: string; // template (worked solution)
  difficulty: Difficulty;
  levels: Level[];
}

export interface CalcResult {
  vars: Vars;
  tables: DataTable[];
  /** Ordered: later questions may rely on earlier ones. */
  questions: CalcQuestion[];
  /** Plain-English description of every placeholder, for the AI prompt. */
  factSheet: { key: string; meaning: string }[];
}

export type Params = Record<string, number | string>;

export const ALL: Level[] = ["JC", "LCO", "LCH"];
export const LC: Level[] = ["LCO", "LCH"];
export const HL: Level[] = ["LCH"];
