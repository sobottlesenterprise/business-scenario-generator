import { formatVar } from "./format";
import type { Vars } from "./types";

const PLACEHOLDER = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

/** Replace {{key}} with the formatted variable. Unknown keys are left visible so they get noticed. */
export function fill(template: string, vars: Vars): string {
  return template.replace(PLACEHOLDER, (m, key: string) => (vars[key] ? formatVar(vars[key]) : m));
}

export function placeholders(template: string): string[] {
  return [...template.matchAll(PLACEHOLDER)].map((m) => m[1]);
}

export function unresolved(template: string, vars: Vars): string[] {
  return placeholders(template).filter((k) => !vars[k]);
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * The reverse of fill(): after a teacher edits rendered text, put placeholders back wherever
 * a current value appears, so "New numbers only" still works on edited text.
 * Longest values first so "€12,500" wins over "€12". Money, %, ratios, whole numbers ≥ 100 and names
 * of at least 3 characters are mapped, and only at word boundaries.
 */
export function unfill(text: string, vars: Vars): string {
  const entries = Object.entries(vars)
    .filter(([, v]) =>
      v.kind === "text" ? String(v.value).length >= 3 : v.kind === "int" || v.kind === "months" ? Number(v.value) >= 100 : true,
    )
    .map(([k, v]) => [k, formatVar(v)] as const)
    .sort((a, b) => b[1].length - a[1].length);
  // Tokenise so earlier replacements aren't re-matched by later ones.
  let parts: (string | { key: string })[] = [text];
  for (const [key, shown] of entries) {
    const re = new RegExp(`(?<![\\w€.,])${escapeRe(shown)}(?![\\w]|[.,]\\d)`, "g");
    parts = parts.flatMap((p) => {
      if (typeof p !== "string") return [p];
      const out: (string | { key: string })[] = [];
      let last = 0;
      for (const m of p.matchAll(re)) {
        out.push(p.slice(last, m.index), { key });
        last = (m.index ?? 0) + m[0].length;
      }
      out.push(p.slice(last));
      return out;
    });
  }
  return parts.map((p) => (typeof p === "string" ? p : `{{${p.key}}}`)).join("");
}
