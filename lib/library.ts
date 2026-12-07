import type { Scenario } from "./types";

const KEY = "bsg.library.v1";

export interface SavedScenario {
  scenario: Scenario;
  savedAt: string;
}

export function loadLibrary(): SavedScenario[] {
  if (typeof window === "undefined") return [];
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(data) ? data.filter((x) => x?.scenario?.id) : [];
  } catch {
    return [];
  }
}

export function saveLibrary(items: SavedScenario[]): void {
  localStorage.setItem(KEY, JSON.stringify(items));
}

/** Insert or update (by scenario id). Newest first. */
export function upsert(items: SavedScenario[], s: Scenario): SavedScenario[] {
  const rest = items.filter((x) => x.scenario.id !== s.id);
  return [{ scenario: s, savedAt: new Date().toISOString() }, ...rest];
}

export function mergeImported(items: SavedScenario[], imported: unknown): SavedScenario[] {
  if (!Array.isArray(imported)) throw new Error("That file is not a scenario library.");
  const valid = imported.filter((x): x is SavedScenario => !!x?.scenario?.id && !!x?.scenario?.questions);
  if (!valid.length) throw new Error("No scenarios found in that file.");
  const ids = new Set(valid.map((v) => v.scenario.id));
  return [...valid, ...items.filter((x) => !ids.has(x.scenario.id))];
}
