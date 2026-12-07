import type { Difficulty, Length, Level } from "./types";

/**
 * Marks per question, by length and difficulty. Long LC questions mirror the ABQ / Section 3
 * style (10/15/20 marks); short starters are quick-fire.
 */
const TABLE: Record<Length, Record<Difficulty, number>> = {
  short: { Easy: 2, Medium: 4, Hard: 6 },
  medium: { Easy: 5, Medium: 10, Hard: 15 },
  long: { Easy: 10, Medium: 15, Hard: 20 },
};

export function marksFor(level: Level, length: Length, difficulty: Difficulty): number {
  if (level === "JC" && length === "long") return TABLE.medium[difficulty];
  return TABLE[length][difficulty];
}

export const DIFFICULTY_ORDER: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };
