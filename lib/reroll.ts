import { runEngine } from "./calc";
import { TEMPLATES } from "./offline/templates";
import { makeRng, newSeed, type Rng } from "./rng";
import type { Scenario, Vars } from "./types";

/** Round to a "nice" number: about two significant figures, e.g. 14,127 → 14,000; 437 → 440; 6.37 → 6.40. */
export function niceRound(x: number): number {
  if (x === 0) return 0;
  const sign = Math.sign(x);
  const a = Math.abs(x);
  const mag = Math.pow(10, Math.floor(Math.log10(a)) - 1);
  const step = a >= 1000 ? mag / 2 : a >= 10 ? mag : 0.1;
  return sign * Math.round(Math.round(a / step) * step * 100) / 100;
}

function scaleFree(vars: Vars, skip: Set<string>, rng: Rng): Vars {
  const out: Vars = { ...vars };
  for (const [k, v] of Object.entries(vars)) {
    if (skip.has(k) || v.locked || typeof v.value !== "number") continue;
    const f = 0.75 + rng.next() * 0.55;
    if (v.kind === "money") out[k] = { ...v, value: niceRound(v.value * f) };
    else if (v.kind === "pct") out[k] = { ...v, value: Math.min(95, Math.max(1, Math.round(v.value * f))) };
    else if (v.kind === "int") out[k] = { ...v, value: Math.max(1, Math.round(v.value * f)) };
  }
  return out;
}

/**
 * "New numbers only": keeps every word the same but draws new figures.
 * - Calculation engines are rerun with a new seed (so answers are recalculated, never guessed).
 * - Offline-template figures are redrawn from their ranges.
 * - Any other figure (e.g. ones written by the AI) is rescaled by 75–130% and rounded.
 */
export function rerollNumbers(s: Scenario, seed: number = newSeed()): Scenario {
  const rng = makeRng(seed);
  let vars: Vars = { ...s.vars };
  const handled = new Set<string>();
  let calc = s.calc;

  for (const [k, r] of Object.entries(s.figureRanges ?? {})) {
    if (!vars[k]) continue;
    vars[k] = { ...vars[k], value: Math.round(rng.step(r.min, r.max, r.step) * 100) / 100 };
    handled.add(k);
  }
  const tpl = s.templateId ? TEMPLATES.find((t) => t.id === s.templateId) : undefined;
  if (tpl?.derived) {
    const raw = Object.fromEntries(Object.keys(tpl.figures ?? {}).map((k) => [k, Number(vars[k]?.value)]));
    for (const [k, v] of Object.entries(tpl.derived(raw))) {
      vars[k] = { value: v, kind: "money" };
      handled.add(k);
    }
  }
  if (s.calc) {
    calc = { ...s.calc, seed: rng.int(1, 2 ** 31 - 1) };
    const result = runEngine(calc);
    Object.assign(vars, result.vars);
    Object.keys(result.vars).forEach((k) => handled.add(k));
    // Tables are templates ({{cf_sales_1}} …), so they pick up the new values automatically.
  }
  vars = scaleFree(vars, handled, rng);
  return { ...s, vars, calc };
}
