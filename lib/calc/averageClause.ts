import { makeRng } from "../rng";
import type { Vars } from "../types";
import { ALL, HL, LC, type CalcResult, type Params } from "./types";

const FRACTIONS: [number, number][] = [[3, 4], [2, 3], [4, 5], [3, 5], [7, 10], [5, 8]];

/** Insurance average clause: compensation = loss × (value insured ÷ actual value), kept to whole euro. */
export function averageClause(seed: number, params: Params = {}): CalcResult {
  const rng = makeRng(seed);
  const asset = String(params.asset ?? "premises and contents");
  const [num, den] = rng.pick(FRACTIONS);
  const unit = den * 10000;
  const actual = rng.int(Math.ceil(200000 / unit), Math.floor(900000 / unit)) * unit;
  const insured = (actual / den) * num;
  const lossUnit = den * 1000;
  const loss = rng.int(Math.ceil((actual * 0.15) / lossUnit), Math.floor((actual * 0.5) / lossUnit)) * lossUnit;
  const comp = (loss * num) / den;
  const excess = rng.pick([250, 500, 1000]);
  const payout = comp - excess;

  const vars: Vars = {
    ac_asset: { value: asset, kind: "text" },
    ac_actual: { value: actual, kind: "money" },
    ac_insured: { value: insured, kind: "money" },
    ac_loss: { value: loss, kind: "money" },
    ac_comp: { value: comp, kind: "money" },
    ac_excess: { value: excess, kind: "money" },
    ac_payout: { value: payout, kind: "money" },
    ac_shortfall: { value: loss - payout, kind: "money" },
    ac_fraction: { value: `${num}/${den}`, kind: "text" },
  };
  return {
    vars,
    tables: [
      {
        title: "Insurance details",
        headers: ["Item", "Figure"],
        rows: [
          { cells: ["Actual (market) value of {{ac_asset}}", "{{ac_actual}}"] },
          { cells: ["Value insured for", "{{ac_insured}}"] },
          { cells: ["Damage caused (loss)", "{{ac_loss}}"] },
          { cells: ["Policy excess", "{{ac_excess}}"] },
        ],
      },
    ],
    questions: [
      {
        key: "full",
        text: "For what value should {{business}} have insured its {{ac_asset}}? Explain your answer.",
        answer: "{{ac_actual}} – the full actual value. Insuring for less than the actual value is under-insurance, so the average clause would apply to any claim.",
        difficulty: "Easy",
        levels: ALL,
      },
      {
        key: "comp",
        text: "Using the average clause, calculate the compensation the insurance company will pay {{business}} (before the excess). Show your workings.",
        answer: "Compensation = Loss × (Value insured ÷ Actual value)\n= {{ac_loss}} × ({{ac_insured}} ÷ {{ac_actual}})\n= {{ac_loss}} × {{ac_fraction}}\n= {{ac_comp}}",
        difficulty: "Medium",
        levels: ALL,
      },
      {
        key: "payout",
        text: "The policy has an excess of {{ac_excess}}. Calculate the amount {{business}} will actually receive, and how much of the loss it must cover itself.",
        answer: "Amount received = {{ac_comp}} − {{ac_excess}} = {{ac_payout}}\nLoss not covered = {{ac_loss}} − {{ac_payout}} = {{ac_shortfall}}",
        difficulty: "Hard",
        levels: LC,
      },
      {
        key: "indemnity",
        text: "Explain how the principle of indemnity applies to the claim by {{business}}, and why the business cannot receive more than {{ac_loss}}.",
        answer: "Indemnity means the insured is restored to the same financial position as before the loss, but cannot make a profit from the claim. The maximum claim is therefore the actual loss of {{ac_loss}}; because of under-insurance the business receives only {{ac_payout}}.",
        difficulty: "Hard",
        levels: HL,
      },
    ],
    factSheet: [
      { key: "ac_asset", meaning: "what is insured" },
      { key: "ac_actual", meaning: "actual (market) value of what is insured" },
      { key: "ac_insured", meaning: "value it was insured for (under-insured)" },
      { key: "ac_loss", meaning: "value of the damage (e.g. after a fire or flood)" },
      { key: "ac_excess", meaning: "policy excess" },
    ],
  };
}
