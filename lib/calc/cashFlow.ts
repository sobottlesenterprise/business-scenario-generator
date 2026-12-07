import { makeRng } from "../rng";
import type { DataTable, Vars } from "../types";
import { ALL, LC, type CalcResult, type Params } from "./types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const CF_MONTHS = 4;

function joinNames(xs: string[]): string {
  if (xs.length <= 1) return xs.join("");
  return `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`;
}

/**
 * Cash flow forecast for 4 months. Every figure is a whole number of euro. The seed is
 * re-drawn internally until at least one month closes in deficit, so there is always a
 * problem for students to solve.
 */
export function cashFlow(seed: number, params: Params = {}): CalcResult {
  const rng = makeRng(seed);
  const scale = Number(params.scale ?? 1); // 1 = small business (sales ~€10k–€30k / month)
  const equipLabel = String(params.equipment ?? "new equipment");
  const grantLabel = String(params.grantLabel ?? "LEO grant");

  let attempt = 0;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    attempt++;
    const startMonth = rng.int(0, 11);
    const months = Array.from({ length: CF_MONTHS }, (_, i) => MONTHS[(startMonth + i) % 12]);
    const r100 = (x: number) => Math.round((x * scale) / 100) * 100;
    const baseSales = rng.step(10000, 25000, 500);
    const sales = months.map(() => r100(baseSales * (0.75 + rng.next() * 0.6)));
    const grantMonth = rng.int(1, CF_MONTHS - 1);
    const grantAmt = r100(rng.step(3000, 8000, 500));
    const grant = months.map((_, i) => (i === grantMonth ? grantAmt : 0));
    const purchasePct = 0.4 + rng.next() * 0.15;
    const purchases = sales.map((s) => r100(s * purchasePct));
    const wagesBase = r100(rng.step(4000, 8000, 250));
    const wages = months.map((_, i) => (i === CF_MONTHS - 1 && rng.next() < 0.5 ? r100(wagesBase * 1.2) : wagesBase));
    const overheads = months.map(() => r100(rng.step(1500, 3500, 100)));
    const equipMonth = rng.int(1, 2);
    const equipAmt = r100(rng.step(12000, 25000, 500));
    const equip = months.map((_, i) => (i === equipMonth ? equipAmt : 0));
    const opening1 = r100(rng.step(2000, 8000, 500));

    const totR = months.map((_, i) => sales[i] + grant[i]);
    const totP = months.map((_, i) => purchases[i] + wages[i] + overheads[i] + equip[i]);
    const net = months.map((_, i) => totR[i] - totP[i]);
    const open: number[] = [];
    const close: number[] = [];
    months.forEach((_, i) => {
      open[i] = i === 0 ? opening1 : close[i - 1];
      close[i] = open[i] + net[i];
    });
    const deficits = months.filter((_, i) => close[i] < 0);
    if (deficits.length === 0 && attempt < 200) continue;
    if (close[CF_MONTHS - 1] < -30000 * scale && attempt < 200) continue; // keep it believable

    const worstIdx = close.indexOf(Math.min(...close));
    // Alternative: lease the equipment instead of buying it outright (no lump-sum payment).
    const altClose: number[] = [];
    months.forEach((_, i) => {
      altClose[i] = (i === 0 ? opening1 : altClose[i - 1]) + net[i] + equip[i];
    });
    const altMin = Math.min(...altClose);

    const vars: Vars = {
      cf_equipment: { value: equipLabel, kind: "text" },
      cf_grant_label: { value: grantLabel, kind: "text" },
      cf_equip: { value: equipAmt, kind: "money" },
      cf_grant: { value: grantAmt, kind: "money" },
      cf_equip_month: { value: months[equipMonth], kind: "text" },
      cf_grant_month: { value: months[grantMonth], kind: "text" },
      cf_opening: { value: opening1, kind: "money" },
      cf_first_month: { value: months[0], kind: "text" },
      cf_last_month: { value: months[CF_MONTHS - 1], kind: "text" },
      cf_deficit_months: { value: deficits.length ? joinNames(deficits) : "none of the months", kind: "text" },
      cf_worst_month: { value: months[worstIdx], kind: "text" },
      cf_worst: { value: close[worstIdx], kind: "money" },
      cf_overdraft_needed: { value: Math.max(0, -close[worstIdx]), kind: "money" },
      cf_alt_min: { value: altMin, kind: "money" },
      cf_alt_close_last: { value: altClose[CF_MONTHS - 1], kind: "money" },
      cf_alt_verdict: {
        value:
          altMin >= 0
            ? "the closing cash never falls below zero, so no overdraft would be needed"
            : `the lowest closing cash would still be negative, so a smaller overdraft of at least ${new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(-altMin)} would still be needed`,
        kind: "text",
      },
    };
    const put = (name: string, arr: number[]) => arr.forEach((v, i) => (vars[`cf_${name}_${i + 1}`] = { value: v, kind: "money" }));
    months.forEach((mo, i) => (vars[`cf_m${i + 1}`] = { value: mo, kind: "text" }));
    put("sales", sales);
    put("grant", grant);
    put("totr", totR);
    put("purch", purchases);
    put("wages", wages);
    put("over", overheads);
    put("equip", equip);
    put("totp", totP);
    put("net", net);
    put("open", open);
    put("close", close);
    put("altclose", altClose);

    const cols = (name: string) => months.map((_, i) => `{{cf_${name}_${i + 1}}}`);
    const all = months.map((_, i) => i + 1);
    const table: DataTable = {
      title: "Cash flow forecast",
      headers: ["", ...months.map((_, i) => `{{cf_m${i + 1}}}`)],
      rows: [
        { cells: ["Receipts", ...months.map(() => "")], bold: true },
        { cells: ["Sales", ...cols("sales")] },
        { cells: ["{{cf_grant_label}}", ...cols("grant")] },
        { cells: ["Total receipts (A)", ...cols("totr")], bold: true, hide: all },
        { cells: ["Payments", ...months.map(() => "")], bold: true },
        { cells: ["Purchases", ...cols("purch")] },
        { cells: ["Wages", ...cols("wages")] },
        { cells: ["Overheads (rent, light & heat)", ...cols("over")] },
        { cells: ["Purchase of {{cf_equipment}}", ...cols("equip")] },
        { cells: ["Total payments (B)", ...cols("totp")], bold: true, hide: all },
        { cells: ["Net cash flow (A − B)", ...cols("net")], bold: true, hide: all },
        { cells: ["Opening cash", ...cols("open")], hide: all.slice(1) },
        { cells: ["Closing cash", ...cols("close")], bold: true, hide: all },
      ],
    };

    const listMonths = (name: string) => months.map((_, i) => `{{cf_m${i + 1}}} {{cf_${name}_${i + 1}}}`).join("; ");

    return {
      vars,
      tables: [table],
      questions: [
        {
          key: "complete",
          text: "Complete the cash flow forecast for {{business}} by calculating total receipts, total payments, net cash flow, and opening and closing cash for each month.",
          answer: `Total receipts: ${listMonths("totr")}\nTotal payments: ${listMonths("totp")}\nNet cash flow: ${listMonths("net")}\nOpening cash: ${listMonths("open")}\nClosing cash: ${listMonths("close")}\n(Figures in brackets are negative. The completed table is shown on the teacher copy.)`,
          difficulty: "Medium",
          levels: ALL,
        },
        {
          key: "net1",
          text: "Explain the term ‘net cash flow’ and state the net cash flow for {{cf_m1}}.",
          answer: "Net cash flow is total receipts minus total payments for the month.\n{{cf_m1}}: {{cf_totr_1}} − {{cf_totp_1}} = {{cf_net_1}}",
          difficulty: "Easy",
          levels: ALL,
        },
        {
          key: "deficit",
          text: "Identify the month(s) in which {{business}} is forecast to have a negative closing cash balance, and explain the main cause.",
          answer:
            "Negative closing cash in: {{cf_deficit_months}}.\nLargest deficit: {{cf_worst}} in {{cf_worst_month}}.\nMain cause: the once-off payment of {{cf_equip}} for {{cf_equipment}} in {{cf_equip_month}}, a large capital payment made out of day-to-day cash.",
          difficulty: "Medium",
          levels: ALL,
        },
        {
          key: "solutions",
          text: "Recommend two ways {{business}} could deal with its forecast cash shortage. Explain each recommendation.",
          answer:
            "Any two, well explained, e.g.:\n• Arrange a bank overdraft of at least {{cf_overdraft_needed}} in advance to cover the largest deficit.\n• Finance the {{cf_equipment}} with a medium-term source (term loan, leasing or hire purchase) instead of paying {{cf_equip}} in cash.\n• Postpone the purchase of the {{cf_equipment}} until cash improves.\n• Negotiate longer trade credit with suppliers to delay purchase payments.\n• Reduce costs, e.g. cut overtime or overheads.\n• Chase debtors / offer a discount for prompt payment.",
          difficulty: "Hard",
          levels: ALL,
        },
        {
          key: "lease",
          text: "If {{business}} leased the {{cf_equipment}} instead of paying {{cf_equip}} for it in {{cf_equip_month}}, calculate the closing cash at the end of {{cf_last_month}}. Would an overdraft still be needed?",
          answer:
            "Remove the {{cf_equip}} payment from {{cf_equip_month}} (ignore lease payments for this calculation).\nRevised closing cash: " +
            months.map((_, i) => `{{cf_m${i + 1}}} {{cf_altclose_${i + 1}}}`).join("; ") +
            "\nClosing cash at end of {{cf_last_month}}: {{cf_alt_close_last}}.\nConclusion: {{cf_alt_verdict}}.",
          difficulty: "Hard",
          levels: LC,
        },
        {
          key: "importance",
          text: "Outline two benefits to {{business}} of preparing a cash flow forecast.",
          answer:
            "Any two, e.g.:\n• Identifies months with a cash shortage in advance so finance (e.g. an overdraft) can be arranged.\n• Identifies months with surplus cash that could be invested or used to repay debt.\n• Required by banks when applying for a loan or overdraft.\n• Acts as a control: actual figures can be compared with forecast figures and corrective action taken.",
          difficulty: "Easy",
          levels: ALL,
        },
      ],
      factSheet: [
        { key: "cf_first_month", meaning: "first month of the forecast" },
        { key: "cf_last_month", meaning: "last month of the forecast" },
        { key: "cf_opening", meaning: "cash in the bank at the start of the first month" },
        { key: "cf_equipment", meaning: "the capital item being bought" },
        { key: "cf_equip", meaning: "cost of that capital item (paid in one lump sum)" },
        { key: "cf_equip_month", meaning: "month the capital item is paid for" },
        { key: "cf_grant_label", meaning: "name of the once-off grant/receipt" },
        { key: "cf_grant", meaning: "amount of the grant" },
        { key: "cf_grant_month", meaning: "month the grant is received" },
      ],
    };
  }
}
