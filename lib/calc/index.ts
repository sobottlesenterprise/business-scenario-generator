import type { CalcSpec } from "../types";
import { averageClause } from "./averageClause";
import { breakEven } from "./breakEven";
import { cashFlow } from "./cashFlow";
import { ratios } from "./ratios";
import type { CalcResult, Params } from "./types";

export const ENGINES: Record<CalcSpec["engine"], (seed: number, params?: Params) => CalcResult> = {
  breakEven,
  cashFlow,
  ratios,
  averageClause,
};

export function runEngine(spec: CalcSpec): CalcResult {
  return ENGINES[spec.engine](spec.seed, spec.params);
}

/** Default parameters for each engine when the AI is writing the story (it can be any business). */
export const DEFAULT_PARAMS: Record<CalcSpec["engine"], Params> = {
  breakEven: { unit: "units", priceMin: 20, priceMax: 60 },
  cashFlow: { equipment: "new equipment", grantLabel: "LEO grant" },
  ratios: { year1: new Date().getFullYear() - 2 },
  averageClause: { asset: "premises and contents" },
};

export type { CalcResult, CalcQuestion, Params } from "./types";
