import { totalMarks } from "./build";
import { fill } from "./template";
import { LEVEL_LABELS, type Scenario } from "./types";

/** Plain-text version for pasting into Word, Google Docs, Teams or OneNote. */
export function toPlainText(s: Scenario, withAnswers: boolean): string {
  const f = (t: string) => fill(t, s.vars);
  const out: string[] = [];
  out.push(f(s.title).toUpperCase());
  out.push(`${s.business.name}, ${s.business.type.toLowerCase()} in ${s.business.location}`);
  out.push(`${LEVEL_LABELS[s.settings.level]} · ${s.topicName} · ${totalMarks(s)} marks`, "");
  out.push(f(s.scenario), "");
  for (const t of s.tables) {
    out.push(f(t.title));
    out.push(t.headers.map(f).join("\t"));
    for (const r of t.rows) out.push(r.cells.map((c, i) => (!withAnswers && r.hide?.includes(i) ? "____" : f(c))).join("\t"));
    out.push("");
  }
  out.push("QUESTIONS");
  s.questions.forEach((q, i) => out.push(`${i + 1}. ${f(q.text)} (${q.marks} marks)`));
  out.push("", "KEY TERMS");
  s.keyTerms.forEach((k) => out.push(`• ${k.term}: ${k.definition}`));
  if (withAnswers) {
    out.push("", "MARKING SCHEME");
    s.questions.forEach((q, i) => {
      const a = s.markingScheme.find((m) => m.questionId === q.id);
      out.push(`${i + 1}. (${q.marks} marks)`, f(a?.answer ?? ""), "");
    });
  }
  return out.join("\n").trim() + "\n";
}
