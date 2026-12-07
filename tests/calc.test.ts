import { describe, expect, it } from "vitest";
import { averageClause } from "@/lib/calc/averageClause";
import { breakEven } from "@/lib/calc/breakEven";
import { cashFlow, CF_MONTHS } from "@/lib/calc/cashFlow";
import { ratios } from "@/lib/calc/ratios";
import { fill, unresolved } from "@/lib/template";
import type { Vars } from "@/lib/types";

const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 13);
const num = (v: Vars, k: string) => Number(v[k].value);
const cents = (x: number) => Math.round(x * 100);
const allTemplates = (r: ReturnType<typeof breakEven>) => [
  ...r.questions.flatMap((q) => [q.text, q.answer]),
  ...r.tables.flatMap((t) => [t.title, ...t.headers, ...t.rows.flatMap((row) => row.cells)]),
];

describe("break-even engine", () => {
  it.each(SEEDS)("seed %i: every answer is arithmetically correct", (seed) => {
    const { vars: v } = breakEven(seed, { priceMin: 18, priceMax: 60 });
    const p = cents(num(v, "be_price")), vc = cents(num(v, "be_varcost")), F = cents(num(v, "be_fixed"));
    const Q = num(v, "be_forecast"), bep = num(v, "be_bep");
    expect(p).toBeGreaterThan(vc);
    expect(vc).toBeGreaterThan(0);
    expect(cents(num(v, "be_contribution"))).toBe(p - vc);
    expect(F % (p - vc)).toBe(0); // break-even point is a whole number of units
    expect(bep).toBe(F / (p - vc));
    expect(Q).toBeGreaterThan(bep);
    expect(num(v, "be_mos")).toBe(Q - bep);
    expect(cents(num(v, "be_bep_revenue"))).toBe(bep * p);
    expect(cents(num(v, "be_revenue_forecast"))).toBe(Q * p);
    expect(cents(num(v, "be_total_cost"))).toBe(F + Q * vc);
    expect(cents(num(v, "be_profit"))).toBe(Q * p - F - Q * vc);
    expect(cents(num(v, "be_profit"))).toBe((Q - bep) * (p - vc)); // MOS × contribution
    const newC = cents(num(v, "be_newprice")) - vc;
    expect(newC).toBeGreaterThan(0);
    expect(num(v, "be_newbep")).toBe(Math.ceil(F / newC));
    expect(num(v, "be_newbep")).toBeGreaterThanOrEqual(bep);
    expect(cents(num(v, "be_newprofit"))).toBe(Q * newC - F);
  });

  it("handles low-priced products in cents (e.g. coffee)", () => {
    for (const seed of SEEDS.slice(0, 50)) {
      const { vars: v } = breakEven(seed, { priceMin: 3, priceMax: 6 });
      const p = cents(num(v, "be_price")), vc = cents(num(v, "be_varcost"));
      expect(p % 10).toBe(0);
      expect(num(v, "be_bep")).toBe(cents(num(v, "be_fixed")) / (p - vc));
    }
  });

  it("uses no unknown placeholders", () => {
    const r = breakEven(1);
    for (const t of allTemplates(r)) expect(unresolved(t.replace(/\{\{business\}\}/g, ""), r.vars)).toEqual([]);
  });

  it("renders a worked example a teacher can check by hand", () => {
    const r = breakEven(42);
    const v = r.vars;
    const answer = fill(r.questions.find((q) => q.key === "bep")!.answer, v);
    expect(answer).toContain(`= ${num(v, "be_bep").toLocaleString("en-IE")} units`);
  });
});

describe("cash flow engine", () => {
  it.each(SEEDS)("seed %i: table adds up and there is a deficit", (seed) => {
    const { vars: v } = cashFlow(seed);
    let prevClose = 0;
    let anyNegative = false;
    for (let i = 1; i <= CF_MONTHS; i++) {
      const g = (k: string) => num(v, `cf_${k}_${i}`);
      expect(g("totr")).toBe(g("sales") + g("grant"));
      expect(g("totp")).toBe(g("purch") + g("wages") + g("over") + g("equip"));
      expect(g("net")).toBe(g("totr") - g("totp"));
      expect(g("open")).toBe(i === 1 ? num(v, "cf_opening") : prevClose);
      expect(g("close")).toBe(g("open") + g("net"));
      for (const k of ["sales", "grant", "purch", "wages", "over", "equip"]) expect(Number.isInteger(g(k))).toBe(true);
      if (g("close") < 0) anyNegative = true;
      prevClose = g("close");
    }
    expect(anyNegative).toBe(true);
    // Worst month and overdraft needed
    const closes = Array.from({ length: CF_MONTHS }, (_, i) => num(v, `cf_close_${i + 1}`));
    expect(num(v, "cf_worst")).toBe(Math.min(...closes));
    expect(num(v, "cf_overdraft_needed")).toBe(-Math.min(...closes));
    // Leasing alternative = closing balances without the equipment payment
    let alt = num(v, "cf_opening");
    for (let i = 1; i <= CF_MONTHS; i++) {
      alt += num(v, `cf_net_${i}`) + num(v, `cf_equip_${i}`);
      expect(num(v, `cf_altclose_${i}`)).toBe(alt);
    }
    expect(num(v, "cf_alt_close_last")).toBe(alt);
  });

  it("uses no unknown placeholders", () => {
    const r = cashFlow(5);
    for (const t of allTemplates(r)) expect(unresolved(t.replace(/\{\{business\}\}/g, ""), r.vars)).toEqual([]);
  });

  it("hides the calculated cells on the student copy but not the given figures", () => {
    const t = cashFlow(5).tables[0];
    const row = (label: string) => t.rows.find((r) => r.cells[0].startsWith(label))!;
    expect(row("Sales").hide).toBeUndefined();
    expect(row("Closing cash").hide).toEqual([1, 2, 3, 4]);
    expect(row("Opening cash").hide).toEqual([2, 3, 4]); // first month's opening cash is given
  });
});

describe("ratio engine", () => {
  it.each(SEEDS)("seed %i: ratios match the accounts", (seed) => {
    const { vars: v } = ratios(seed);
    for (const n of ["1", "2"]) {
      const g = (k: string) => num(v, `rt_${k}${n}`);
      expect(g("gp")).toBe(g("sales") - g("cos"));
      expect(g("np")).toBe(g("gp") - g("exp"));
      expect(g("ce")).toBe(g("equity") + g("debt"));
      expect(g("np")).toBeGreaterThan(0);
      expect(g("stock")).toBeGreaterThan(0);
      expect(g("stock")).toBeLessThan(g("ca"));
      expect(g("equity")).toBeGreaterThan(0);
      expect(g("debt")).toBeGreaterThan(0);
      // Exact half-up rounding using integer arithmetic (all account figures are whole thousands).
      const pct1 = (a: number, b: number) => Math.round((a * 1000) / b) / 10;
      const rat2 = (a: number, b: number) => Math.round((a * 100) / b) / 100;
      expect(g("gm")).toBe(pct1(g("gp"), g("sales")));
      expect(g("nm")).toBe(pct1(g("np"), g("sales")));
      expect(g("roce")).toBe(pct1(g("np"), g("ce")));
      expect(g("cr")).toBe(rat2(g("ca"), g("cl")));
      expect(g("at")).toBe(rat2(g("ca") - g("stock"), g("cl")));
      expect(g("de")).toBe(rat2(g("debt"), g("equity")));
      expect(g("quick")).toBe(g("ca") - g("stock"));
    }
    // Trend wording matches the numbers
    const t = (k: string) => String(v[`rt_${k}_trend`].value);
    const a1 = num(v, "rt_cr1"), a2 = num(v, "rt_cr2");
    expect(t("cr")).toBe(a1 === a2 ? "stayed the same" : a2 > a1 ? "improved" : "disimproved");
    const d1 = num(v, "rt_de1"), d2 = num(v, "rt_de2");
    expect(t("de")).toBe(d1 === d2 ? "stayed the same" : d2 < d1 ? "improved" : "disimproved");
  });

  it("uses no unknown placeholders", () => {
    const r = ratios(9);
    for (const t of allTemplates(r)) expect(unresolved(t.replace(/\{\{business\}\}/g, ""), r.vars)).toEqual([]);
  });
});

describe("insurance average clause", () => {
  it.each(SEEDS)("seed %i: compensation = loss × insured ÷ actual, whole euro", (seed) => {
    const { vars: v } = averageClause(seed);
    const actual = num(v, "ac_actual"), insured = num(v, "ac_insured"), loss = num(v, "ac_loss");
    expect(insured).toBeLessThan(actual);
    expect(loss).toBeLessThan(insured);
    expect(num(v, "ac_comp")).toBe((loss * insured) / actual);
    expect(Number.isInteger(num(v, "ac_comp"))).toBe(true);
    expect(num(v, "ac_payout")).toBe(num(v, "ac_comp") - num(v, "ac_excess"));
    expect(num(v, "ac_shortfall")).toBe(loss - num(v, "ac_payout"));
    const [a, b] = String(v.ac_fraction.value).split("/").map(Number);
    expect(a / b).toBeCloseTo(insured / actual, 10);
  });
});

describe("determinism", () => {
  it("same seed gives the same numbers", () => {
    expect(breakEven(77).vars).toEqual(breakEven(77).vars);
    expect(cashFlow(77).vars).toEqual(cashFlow(77).vars);
    expect(ratios(77).vars).toEqual(ratios(77).vars);
  });
});
