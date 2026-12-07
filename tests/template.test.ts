import { describe, expect, it } from "vitest";
import { formatMoney } from "@/lib/format";
import { niceRound } from "@/lib/reroll";
import { fill, unfill } from "@/lib/template";
import type { Vars } from "@/lib/types";

const vars: Vars = {
  p1: { value: "Aoife Murphy", kind: "text", locked: true },
  business: { value: "Bean & Gone Cork", kind: "text", locked: true },
  loan: { value: 12500, kind: "money" },
  small: { value: 12, kind: "money" },
  price: { value: 4.5, kind: "money" },
  rate: { value: 3.5, kind: "pct" },
  cr: { value: 1.8, kind: "ratio" },
  neg: { value: -1200, kind: "money" },
  staff: { value: 4, kind: "int" },
};

describe("formatting", () => {
  it("formats euro Irish-style", () => {
    expect(formatMoney(12500)).toBe("€12,500");
    expect(formatMoney(4.5)).toBe("€4.50");
    expect(formatMoney(-1200)).toBe("(€1,200)");
  });
  it("fills placeholders", () => {
    expect(fill("{{p1}} borrowed {{loan}} at {{rate}}; ratio {{cr}}; price {{price}}; {{neg}}", vars)).toBe(
      "Aoife Murphy borrowed €12,500 at 3.5%; ratio 1.80 : 1; price €4.50; (€1,200)",
    );
    expect(fill("{{missing}}", vars)).toBe("{{missing}}");
  });
});

describe("unfill (inline edits keep their placeholders)", () => {
  it("round-trips rendered text", () => {
    const t = "{{p1}} of {{business}} borrowed {{loan}} (not {{small}}) at {{rate}}. Ratio {{cr}}. {{neg}}";
    expect(unfill(fill(t, vars), vars)).toBe(t);
  });
  it("maps teacher-typed text back to placeholders and leaves other numbers alone", () => {
    const edited = "Aoife Murphy now needs €12,500 for 4 new staff in 2026, and pays €4.50 a coffee.";
    expect(unfill(edited, vars)).toBe("{{p1}} now needs {{loan}} for 4 new staff in 2026, and pays {{price}} a coffee.");
  });
  it("does not match a value inside a longer number", () => {
    expect(unfill("€12,5000 and €125", vars)).toBe("€12,5000 and €125");
  });
});

describe("niceRound", () => {
  it("rounds to friendly figures", () => {
    expect(niceRound(14127)).toBe(14000);
    expect(niceRound(437)).toBe(440);
    expect(niceRound(6.37)).toBe(6.4);
  });
});
