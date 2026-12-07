import type { Var } from "./types";

const eur0 = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0, minimumFractionDigits: 0 });
const eur2 = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 2, minimumFractionDigits: 2 });
const num = new Intl.NumberFormat("en-IE", { maximumFractionDigits: 2 });

/** €12,500 (whole euro) or €4.50 (cents). Negative values shown as (€1,200) like a cash flow statement. */
export function formatMoney(v: number): string {
  const abs = Math.abs(v);
  const s = Number.isInteger(abs) ? eur0.format(abs) : eur2.format(abs);
  return v < 0 ? `(${s})` : s;
}

export function formatVar(v: Var): string {
  if (typeof v.value === "string") return v.value;
  const n = v.value;
  switch (v.kind) {
    case "money":
      return formatMoney(n);
    case "pct":
      return `${num.format(n)}%`;
    case "ratio":
      return `${n.toFixed(2)} : 1`;
    case "int":
    case "months":
    default:
      return num.format(n);
  }
}

/** Round to 2 decimal places avoiding floating-point drift (e.g. 1.005). */
export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}
export function round1(n: number): number {
  return Math.round((n + Number.EPSILON) * 10) / 10;
}
