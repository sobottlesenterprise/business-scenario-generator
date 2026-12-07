import { makeRng } from "../rng";
import type { Vars } from "../types";
import { ALL, HL, LC, type CalcResult, type Params } from "./types";

/**
 * Break-even analysis. All money is handled in cents (integers) so there is no floating-point error.
 * Fixed costs are built as contribution × a round break-even quantity, so the break-even point is
 * always a whole number of units (as in exam questions).
 */
export function breakEven(seed: number, params: Params = {}): CalcResult {
  const rng = makeRng(seed);
  const unit = String(params.unit ?? "units");
  const priceMin = Number(params.priceMin ?? 20);
  const priceMax = Number(params.priceMax ?? 60);
  const cents = priceMax < 15; // low-priced products (e.g. coffee) use cent prices
  const priceStep = cents ? 0.1 : priceMax >= 100 ? 5 : 1;

  const priceC = Math.round(rng.step(priceMin, priceMax, priceStep) * 100);
  const varShare = 0.35 + rng.next() * 0.3; // variable cost is 35–65% of price
  const varStepC = cents ? 10 : 100;
  let varC = Math.round((priceC * varShare) / varStepC) * varStepC;
  if (varC <= 0) varC = varStepC;
  if (varC >= priceC) varC = priceC - varStepC;
  const contribC = priceC - varC;

  const bepStep = cents ? 500 : 50;
  const bep = rng.step(cents ? 4000 : 400, cents ? 30000 : 6000, bepStep);
  const fixedC = contribC * bep;
  const forecast = Math.round((bep * (1.3 + rng.next() * 0.5)) / bepStep) * bepStep;

  const revenueForecastC = forecast * priceC;
  const varTotalC = forecast * varC;
  const totalCostC = fixedC + varTotalC;
  const profitC = revenueForecastC - totalCostC;
  const mos = forecast - bep;

  // Higher level: competitor forces a price cut (in whole steps, smaller than the contribution).
  const cutC = Math.max(varStepC, Math.round((contribC * (0.15 + rng.next() * 0.2)) / varStepC) * varStepC);
  const newPriceC = priceC - cutC;
  const newContribC = newPriceC - varC;
  const newBepExact = fixedC / newContribC;
  const newBep = Math.ceil(newBepExact - 1e-9);
  const newBepExactWhole = Number.isInteger(Math.round(newBepExact * 1e6) / 1e6);
  const newProfitC = forecast * newContribC - fixedC;

  const m = (c: number) => ({ value: c / 100, kind: "money" as const });
  const n = (v: number) => ({ value: v, kind: "int" as const });
  const vars: Vars = {
    be_unit: { value: unit, kind: "text" },
    be_price: m(priceC),
    be_varcost: m(varC),
    be_fixed: m(fixedC),
    be_forecast: n(forecast),
    be_contribution: m(contribC),
    be_bep: n(bep),
    be_bep_revenue: m(bep * priceC),
    be_mos: n(mos),
    be_mos_revenue: m(mos * priceC),
    be_revenue_forecast: m(revenueForecastC),
    be_var_total: m(varTotalC),
    be_total_cost: m(totalCostC),
    be_profit: m(profitC),
    be_cut: m(cutC),
    be_newprice: m(newPriceC),
    be_newcontrib: m(newContribC),
    be_newbep: n(newBep),
    be_newprofit: m(newProfitC),
    be_newbep_note: {
      value: newBepExactWhole ? "" : ` (${(Math.round(newBepExact * 100) / 100).toLocaleString("en-IE")} rounded up, because you cannot sell part of a unit)`,
      kind: "text",
    },
  };

  return {
    vars,
    tables: [
      {
        title: "Cost and sales information",
        headers: ["Item", "Figure"],
        rows: [
          { cells: ["Selling price per unit", "{{be_price}}"] },
          { cells: ["Variable cost per unit", "{{be_varcost}}"] },
          { cells: ["Fixed costs (per year)", "{{be_fixed}}"] },
          { cells: ["Forecast output (units)", "{{be_forecast}} {{be_unit}}"] },
        ],
      },
    ],
    questions: [
      {
        key: "contribution",
        text: "Calculate the contribution per unit for {{business}}. Show your workings.",
        answer: "Contribution per unit = Selling price − Variable cost per unit\n= {{be_price}} − {{be_varcost}}\n= {{be_contribution}} per unit",
        difficulty: "Easy",
        levels: ALL,
      },
      {
        key: "bep",
        text: "Calculate the break-even point in units. Show your workings.",
        answer: "Break-even point = Fixed costs ÷ Contribution per unit\n= {{be_fixed}} ÷ {{be_contribution}}\n= {{be_bep}} {{be_unit}}",
        difficulty: "Medium",
        levels: ALL,
      },
      {
        key: "mos",
        text: "Calculate the margin of safety at the forecast output, in units and in euro.",
        answer: "Margin of safety = Forecast output − Break-even output\n= {{be_forecast}} − {{be_bep}}\n= {{be_mos}} {{be_unit}}\nIn euro: {{be_mos}} × {{be_price}} = {{be_mos_revenue}}",
        difficulty: "Medium",
        levels: ALL,
      },
      {
        key: "profit",
        text: "Calculate the profit {{business}} will make if it sells the forecast output.",
        answer:
          "Total revenue = {{be_forecast}} × {{be_price}} = {{be_revenue_forecast}}\nTotal variable costs = {{be_forecast}} × {{be_varcost}} = {{be_var_total}}\nTotal costs = {{be_fixed}} + {{be_var_total}} = {{be_total_cost}}\nProfit = {{be_revenue_forecast}} − {{be_total_cost}} = {{be_profit}}\n(Check: margin of safety × contribution = {{be_mos}} × {{be_contribution}} = {{be_profit}})",
        difficulty: "Hard",
        levels: ALL,
      },
      {
        key: "bepRevenue",
        text: "Calculate the break-even point in sales revenue (€).",
        answer: "Break-even revenue = Break-even units × Selling price\n= {{be_bep}} × {{be_price}}\n= {{be_bep_revenue}}",
        difficulty: "Medium",
        levels: LC,
      },
      {
        key: "chart",
        text: "Illustrate the break-even chart for {{business}}, clearly showing the fixed cost, total cost and total revenue lines, the break-even point and the margin of safety at forecast output.",
        answer:
          "Axes: output ({{be_unit}}) on the horizontal axis, 0 to {{be_forecast}}; costs/revenue (€) on the vertical axis.\nFixed costs: horizontal line at {{be_fixed}}.\nTotal costs: from (0, {{be_fixed}}) to ({{be_forecast}}, {{be_total_cost}}).\nTotal revenue: from (0, €0) to ({{be_forecast}}, {{be_revenue_forecast}}).\nBreak-even point where TR and TC cross: {{be_bep}} {{be_unit}} / {{be_bep_revenue}}.\nMargin of safety: the distance from {{be_bep}} to {{be_forecast}} units ({{be_mos}} {{be_unit}}).\nMarks: title, labelled axes, each line correctly plotted and labelled, BEP and MOS shown.",
        difficulty: "Hard",
        levels: LC,
      },
      {
        key: "priceCut",
        text: "A competitor opens nearby and {{business}} reduces its selling price by {{be_cut}}. Calculate the new break-even point and the new profit at forecast output, and comment on the decision.",
        answer:
          "New price = {{be_price}} − {{be_cut}} = {{be_newprice}}\nNew contribution = {{be_newprice}} − {{be_varcost}} = {{be_newcontrib}}\nNew break-even point = {{be_fixed}} ÷ {{be_newcontrib}} = {{be_newbep}} {{be_unit}}{{be_newbep_note}}\nNew profit = ({{be_forecast}} × {{be_newcontrib}}) − {{be_fixed}} = {{be_newprofit}}\nComment: the break-even point rises from {{be_bep}} to {{be_newbep}} units and profit falls from {{be_profit}} to {{be_newprofit}}, so the business carries more risk. The cut is only worthwhile if it protects or increases sales volume (e.g. stops customers switching to the competitor).",
        difficulty: "Hard",
        levels: HL,
      },
    ],
    factSheet: [
      { key: "be_unit", meaning: "what one unit of output is (e.g. 'candles')" },
      { key: "be_price", meaning: "selling price per unit" },
      { key: "be_varcost", meaning: "variable cost per unit" },
      { key: "be_fixed", meaning: "total fixed costs per year" },
      { key: "be_forecast", meaning: "forecast output/sales in units for the year" },
      { key: "be_cut", meaning: "price reduction forced by a competitor (Higher Level question)" },
    ],
  };
}
