import { round1, round2 } from "../format";
import { makeRng, type Rng } from "../rng";
import type { Vars } from "../types";
import { ALL, HL, LC, type CalcResult, type Params } from "./types";

interface YearFigures {
  sales: number; cos: number; gp: number; exp: number; np: number;
  ca: number; stock: number; cl: number; debt: number; equity: number; ce: number;
}
export interface YearRatios { gm: number; nm: number; roce: number; cr: number; at: number; de: number }

const K = 1000;
const rk = (x: number) => Math.round(x / K) * K;
const between = (rng: Rng, lo: number, hi: number) => lo + rng.next() * (hi - lo);

function buildYear(
  rng: Rng,
  sales: number,
  t: { gm: [number, number]; nm: [number, number]; cr: [number, number]; at: [number, number]; roce: [number, number]; de: [number, number] },
): YearFigures {
  const gp = rk(sales * between(rng, ...t.gm));
  const np = rk(sales * between(rng, ...t.nm));
  const cos = sales - gp;
  const exp = gp - np;
  const cl = rk(sales * between(rng, 0.08, 0.14));
  const ca = rk(cl * between(rng, ...t.cr));
  const quick = rk(cl * between(rng, ...t.at));
  const stock = Math.max(K, Math.min(ca - K, ca - quick));
  const ce = rk(np / between(rng, ...t.roce));
  const de = between(rng, ...t.de);
  const equity = rk(ce / (1 + de));
  const debt = ce - equity;
  return { sales, cos, gp, exp, np, ca, stock, cl, debt, equity, ce };
}

export function ratiosOf(y: YearFigures): YearRatios {
  return {
    gm: round1((y.gp / y.sales) * 100),
    nm: round1((y.np / y.sales) * 100),
    roce: round1((y.np / y.ce) * 100),
    cr: round2(y.ca / y.cl),
    at: round2((y.ca - y.stock) / y.cl),
    de: round2(y.debt / y.equity),
  };
}

const trend = (a: number, b: number, higherIsBetter = true) =>
  b === a ? "stayed the same" : (b > a) === higherIsBetter ? "improved" : "disimproved";

export function ratios(seed: number, params: Params = {}): CalcResult {
  const rng = makeRng(seed);
  const scale = Number(params.scale ?? 1);
  const y1Label = Number(params.year1 ?? 2025);
  const story = rng.pick(["expansion", "improving", "squeeze"] as const);

  const sales1 = rk(rng.step(400 * K, 1200 * K, 10 * K) * scale);
  const y1 = buildYear(rng, sales1, { gm: [0.32, 0.42], nm: [0.09, 0.14], cr: [1.8, 2.4], at: [0.9, 1.2], roce: [0.1, 0.18], de: [0.3, 0.7] });
  const growth = story === "squeeze" ? between(rng, 1.15, 1.3) : between(rng, 1.02, 1.15);
  const y2Targets = {
    expansion: { gm: [0.3, 0.38], nm: [0.05, 0.08], cr: [1.2, 1.6], at: [0.6, 0.85], roce: [0.05, 0.09], de: [1.2, 1.8] },
    improving: { gm: [0.4, 0.46], nm: [0.13, 0.17], cr: [2.0, 2.6], at: [1.05, 1.4], roce: [0.16, 0.24], de: [0.2, 0.45] },
    squeeze: { gm: [0.28, 0.34], nm: [0.07, 0.1], cr: [1.1, 1.45], at: [0.55, 0.8], roce: [0.09, 0.14], de: [0.5, 0.9] },
  }[story] as Parameters<typeof buildYear>[2];
  const y2 = buildYear(rng, rk(sales1 * growth), y2Targets);
  const r1 = ratiosOf(y1);
  const r2 = ratiosOf(y2);
  const deposit = rng.pick([2, 2.5, 3, 3.5]);
  const loan = rk(rng.step(50 * K, 200 * K, 10 * K) * scale);

  const liquidityComment = (cr: number, at: number) =>
    `${cr >= 2 ? "at or above the ideal of 2 : 1" : cr >= 1.5 ? "slightly below the ideal of 2 : 1" : "well below the ideal of 2 : 1"}; acid test ${at >= 1 ? "at or above the ideal of 1 : 1" : "below the ideal of 1 : 1, so the business depends on selling stock to pay its short-term debts"}`;
  const gearingComment = (de: number) => (de > 1 ? "highly geared (more debt than equity) – more risk and high interest costs" : "lowly geared (less debt than equity) – lower risk, room to borrow");

  const risky = r2.de > 1 || r2.at < 0.8 || r2.cr < 1.3;
  const verdict = risky
    ? `Advise caution / refuse: in {{rt_y2}} the business is ${r2.de > 1 ? "highly geared (" + r2.de.toFixed(2) + " : 1)" : "not highly geared"} and its acid test ratio is ${r2.at.toFixed(2)} : 1. ${r2.at < 1 ? "Liquidity is weak, so it may struggle to meet repayments." : ""} The bank could ask for extra security, a smaller loan, or equity finance to be raised first.`
    : `Advise approval: in {{rt_y2}} the business is lowly geared (${r2.de.toFixed(2)} : 1), liquidity is ${r2.at >= 1 ? "good" : "acceptable"} (acid test ${r2.at.toFixed(2)} : 1) and ROCE of ${r2.roce}% is well above the deposit rate of {{rt_deposit}}, so it can afford the interest and repayments.`;

  const money = (v: number) => ({ value: v, kind: "money" as const });
  const vars: Vars = {
    rt_y1: { value: String(y1Label), kind: "text" },
    rt_y2: { value: String(y1Label + 1), kind: "text" },
    rt_deposit: { value: deposit, kind: "pct" },
    rt_loan: money(loan),
    rt_verdict: { value: "", kind: "text" },
  };
  (["1", "2"] as const).forEach((n) => {
    const y = n === "1" ? y1 : y2;
    const r = n === "1" ? r1 : r2;
    for (const [k, v] of Object.entries(y)) vars[`rt_${k}${n}`] = money(v);
    vars[`rt_quick${n}`] = money(y.ca - y.stock);
    vars[`rt_gm${n}`] = { value: r.gm, kind: "pct" };
    vars[`rt_nm${n}`] = { value: r.nm, kind: "pct" };
    vars[`rt_roce${n}`] = { value: r.roce, kind: "pct" };
    vars[`rt_cr${n}`] = { value: r.cr, kind: "ratio" };
    vars[`rt_at${n}`] = { value: r.at, kind: "ratio" };
    vars[`rt_de${n}`] = { value: r.de, kind: "ratio" };
    vars[`rt_liq_comment${n}`] = { value: liquidityComment(r.cr, r.at), kind: "text" };
    vars[`rt_gear_comment${n}`] = { value: gearingComment(r.de), kind: "text" };
  });
  vars.rt_cr_trend = { value: trend(r1.cr, r2.cr), kind: "text" };
  vars.rt_at_trend = { value: trend(r1.at, r2.at), kind: "text" };
  vars.rt_gm_trend = { value: trend(r1.gm, r2.gm), kind: "text" };
  vars.rt_nm_trend = { value: trend(r1.nm, r2.nm), kind: "text" };
  vars.rt_roce_trend = { value: trend(r1.roce, r2.roce), kind: "text" };
  vars.rt_de_trend = { value: trend(r1.de, r2.de, false), kind: "text" };
  vars.rt_roce_vs_deposit = {
    value: r2.roce > deposit ? "higher than the risk-free deposit rate, so the investment is worthwhile" : "lower than the risk-free deposit rate, so investors would earn more by leaving their money on deposit",
    kind: "text",
  };
  vars.rt_verdict = { value: verdict.replace("{{rt_y2}}", String(y1Label + 1)).replace("{{rt_deposit}}", `${deposit}%`), kind: "text" };

  const row = (label: string, k: keyof YearFigures, bold = false, hide = false) => ({
    cells: [label, `{{rt_${k}1}}`, `{{rt_${k}2}}`],
    bold,
    hide: hide ? [1, 2] : undefined,
  });

  return {
    vars,
    tables: [
      {
        title: "Extracts from the final accounts",
        headers: ["", "{{rt_y1}}", "{{rt_y2}}"],
        rows: [
          row("Sales", "sales"),
          row("Cost of sales", "cos"),
          row("Gross profit", "gp", true),
          row("Expenses", "exp"),
          row("Net profit", "np", true),
          row("Current assets", "ca"),
          row("  of which: closing stock", "stock"),
          row("Current liabilities", "cl"),
          row("Long-term debt (loans)", "debt"),
          row("Equity (share capital + reserves)", "equity"),
          row("Capital employed (equity + long-term debt)", "ce", true),
        ],
      },
    ],
    questions: [
      {
        key: "gm",
        text: "Calculate the gross profit margin for {{rt_y1}} and {{rt_y2}}, and comment on the trend.",
        answer:
          "Gross margin = Gross profit ÷ Sales × 100\n{{rt_y1}}: {{rt_gp1}} ÷ {{rt_sales1}} × 100 = {{rt_gm1}}\n{{rt_y2}}: {{rt_gp2}} ÷ {{rt_sales2}} × 100 = {{rt_gm2}}\nComment: the gross margin has {{rt_gm_trend}}. A fall could be due to higher purchase costs or price cuts; a rise to better buying or higher prices.",
        difficulty: "Easy",
        levels: ALL,
      },
      {
        key: "cr",
        text: "Calculate the current ratio for {{rt_y1}} and {{rt_y2}}, and comment on the liquidity of {{business}}.",
        answer:
          "Current ratio = Current assets ÷ Current liabilities\n{{rt_y1}}: {{rt_ca1}} ÷ {{rt_cl1}} = {{rt_cr1}}\n{{rt_y2}}: {{rt_ca2}} ÷ {{rt_cl2}} = {{rt_cr2}}\nComment: liquidity has {{rt_cr_trend}}. In {{rt_y2}} the current ratio is {{rt_liq_comment2}}.",
        difficulty: "Medium",
        levels: ALL,
      },
      {
        key: "nm",
        text: "Calculate the net profit margin for both years and explain one possible reason for the change.",
        answer:
          "Net margin = Net profit ÷ Sales × 100\n{{rt_y1}}: {{rt_np1}} ÷ {{rt_sales1}} × 100 = {{rt_nm1}}\n{{rt_y2}}: {{rt_np2}} ÷ {{rt_sales2}} × 100 = {{rt_nm2}}\nThe net margin has {{rt_nm_trend}}. Possible reason: changes in control of expenses ({{rt_exp1}} → {{rt_exp2}}) or in the gross margin ({{rt_gm1}} → {{rt_gm2}}).",
        difficulty: "Medium",
        levels: ALL,
      },
      {
        key: "at",
        text: "Calculate the acid test ratio for {{rt_y1}} and {{rt_y2}}, and explain why it is a stricter test of liquidity than the current ratio.",
        answer:
          "Acid test = (Current assets − Closing stock) ÷ Current liabilities\n{{rt_y1}}: ({{rt_ca1}} − {{rt_stock1}}) ÷ {{rt_cl1}} = {{rt_quick1}} ÷ {{rt_cl1}} = {{rt_at1}}\n{{rt_y2}}: ({{rt_ca2}} − {{rt_stock2}}) ÷ {{rt_cl2}} = {{rt_quick2}} ÷ {{rt_cl2}} = {{rt_at2}}\nThe acid test has {{rt_at_trend}}. It is stricter because stock is excluded – stock may take time to sell or may be unsaleable. Ideal 1 : 1.",
        difficulty: "Medium",
        levels: LC,
      },
      {
        key: "roce",
        text: "Calculate the return on capital employed (ROCE) for both years. Compare it with the bank deposit rate of {{rt_deposit}}.",
        answer:
          "ROCE = Net profit ÷ Capital employed × 100\n{{rt_y1}}: {{rt_np1}} ÷ {{rt_ce1}} × 100 = {{rt_roce1}}\n{{rt_y2}}: {{rt_np2}} ÷ {{rt_ce2}} × 100 = {{rt_roce2}}\nROCE has {{rt_roce_trend}}. In {{rt_y2}} it is {{rt_roce_vs_deposit}}.",
        difficulty: "Hard",
        levels: LC,
      },
      {
        key: "de",
        text: "Calculate the debt/equity ratio for both years. Explain what it shows about {{business}}.",
        answer:
          "Debt/equity = Long-term debt ÷ Equity\n{{rt_y1}}: {{rt_debt1}} ÷ {{rt_equity1}} = {{rt_de1}}\n{{rt_y2}}: {{rt_debt2}} ÷ {{rt_equity2}} = {{rt_de2}}\nGearing has {{rt_de_trend}}. In {{rt_y2}} the business is {{rt_gear_comment2}}.",
        difficulty: "Hard",
        levels: HL,
      },
      {
        key: "loan",
        text: "{{business}} has applied to its bank for a further loan of {{rt_loan}}. Using the ratios you have calculated, advise the bank whether to approve the loan.",
        answer: "{{rt_verdict}}\n(Credit any reasoned answer that uses at least two ratios from different categories – liquidity, profitability, gearing.)",
        difficulty: "Hard",
        levels: HL,
      },
    ],
    factSheet: [
      { key: "rt_y1", meaning: "first year of accounts" },
      { key: "rt_y2", meaning: "second year of accounts" },
      { key: "rt_sales1", meaning: `sales in year 1 (story for year 2: ${story === "expansion" ? "a big expansion financed mostly by new loans; profit margins fell" : story === "improving" ? "a strong year – better margins, loans being paid down" : "fast sales growth but cash got tight and margins slipped"})` },
      { key: "rt_sales2", meaning: "sales in year 2" },
      { key: "rt_loan", meaning: "new loan the business is applying for" },
    ],
  };
}
