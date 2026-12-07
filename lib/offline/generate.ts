import { selectCalcQuestions, assembleScenario, keyTermCount, type PlainQuestion } from "../build";
import { runEngine } from "../calc";
import { findPlace, pickPeople, pickPlace } from "../names";
import { makeRng, newSeed } from "../rng";
import { fill } from "../template";
import { TOPIC_BY_ID } from "../topics";
import type { Difficulty, Scenario, Settings, Vars } from "../types";
import { TEMPLATES, type OfflineTemplate } from "./templates";

export interface OfflineResult {
  scenario: Scenario;
  notice?: string;
}

function scoreTemplate(t: OfflineTemplate, twist: string): number {
  const s = twist.toLowerCase();
  return t.keywords.reduce((n, k) => n + (s.includes(k.toLowerCase()) ? 1 : 0), 0);
}

export function templatesForTopic(topic: string): OfflineTemplate[] {
  return TEMPLATES.filter((t) => t.topic === topic);
}

/** Draw template figures (and derived ones) from their ranges. */
export function drawFigures(t: OfflineTemplate, rng: ReturnType<typeof makeRng>): Vars {
  const vars: Vars = {};
  const raw: Record<string, number> = {};
  for (const [k, r] of Object.entries(t.figures ?? {})) {
    raw[k] = Math.round(rng.step(r.min, r.max, r.step) * 100) / 100;
    vars[k] = { value: raw[k], kind: r.kind ?? "money" };
  }
  if (t.derived) for (const [k, v] of Object.entries(t.derived(raw))) vars[k] = { value: v, kind: "money" };
  return vars;
}

export function generateOffline(settings: Settings, seed: number = newSeed(), avoidTemplateId?: string): OfflineResult {
  const rng = makeRng(seed);
  const topic = TOPIC_BY_ID[settings.topic];
  if (!topic) throw new Error(`Unknown topic: ${settings.topic}`);
  let pool = templatesForTopic(topic.id);
  if (pool.length === 0) throw new Error(`No offline scenarios for ${topic.name}`);
  if (avoidTemplateId && pool.length > 1) pool = pool.filter((t) => t.id !== avoidTemplateId);

  const twist = settings.twist.trim();
  let template = rng.pick(pool);
  if (twist) {
    const best = Math.max(...pool.map((t) => scoreTemplate(t, twist)));
    if (best > 0) template = rng.pick(pool.filter((t) => scoreTemplate(t, twist) === best));
  }

  // People and place
  const people = pickPeople(rng, Math.max(3, template.people));
  const twistPlace = twist ? findPlace(twist) : undefined;
  const place = twistPlace ?? pickPlace(rng, template.counties);
  const vars: Vars = {
    town: { value: place.town, kind: "text", locked: true },
    county: { value: place.county, kind: "text", locked: true },
  };
  people.forEach((p, i) => {
    vars[`p${i + 1}`] = { value: p.full, kind: "text", locked: true };
    vars[`p${i + 1}_first`] = { value: p.first, kind: "text", locked: true };
    vars[`p${i + 1}_surname`] = { value: p.surname, kind: "text", locked: true };
  });
  vars.business = { value: fill(rng.pick(template.businessNames), vars), kind: "text", locked: true };
  Object.assign(vars, drawFigures(template, rng));

  // Calculation engine for numeric topics
  let calc: Scenario["calc"];
  let calcQs: ReturnType<typeof selectCalcQuestions> = [];
  let tables: Scenario["tables"] = [];
  if (topic.engine) {
    calc = { engine: topic.engine, seed: rng.int(1, 2 ** 31 - 1), params: template.engineParams };
    const result = runEngine(calc);
    Object.assign(vars, result.vars);
    tables = result.tables;
    calcQs = selectCalcQuestions(result.questions, settings.level, settings.questionCount);
  }

  // Written questions: template questions for this level, then key-term questions as padding
  const needed = settings.questionCount - calcQs.length;
  const pref: Record<Settings["length"], Record<Difficulty, number>> = {
    short: { Easy: 0, Medium: 1, Hard: 2 },
    medium: { Easy: 1, Medium: 0, Hard: 1 },
    long: { Easy: 2, Medium: 1, Hard: 0 },
  };
  const eligible = template.questions
    .map((q, i) => ({ q, i }))
    .filter(({ q }) => !q.levels || q.levels.includes(settings.level))
    .sort((a, b) => pref[settings.length][a.q.difficulty] - pref[settings.length][b.q.difficulty] || a.i - b.i)
    .slice(0, needed)
    .sort((a, b) => a.i - b.i)
    .map(({ q }) => q as PlainQuestion);
  const terms = rng.shuffle(topic.keyTerms);
  while (eligible.length < needed && terms.length) {
    const t = terms.shift()!;
    eligible.push({
      text: `Explain the term ‘${t.term}’ and give an example of it from the case of {{business}}.`,
      answer: `${t.definition}\nExample: credit any relevant example from the scenario.`,
      difficulty: "Easy",
    });
  }

  const paraCount = settings.length === "short" ? 1 : settings.length === "medium" ? 2 : template.paragraphs.length;
  const scenarioText = template.paragraphs.slice(0, paraCount).join("\n\n");

  let notice: string | undefined;
  if (twist) {
    const used: string[] = [];
    if (twistPlace) used.push(`location (${place.town})`);
    if (scoreTemplate(template, twist) > 0) used.push("business type");
    notice = used.length
      ? `Offline mode used your twist for: ${used.join(" and ")}.`
      : "Offline mode can only match your twist to a town/county or a business type in its bank. Add an API key for fully custom scenarios.";
  }

  const scenario = assembleScenario({
    settings,
    source: "offline",
    title: template.title,
    business: { name: String(vars.business.value), type: template.businessType, location: `${place.town}, Co. ${place.county}` },
    scenario: scenarioText,
    tables,
    calcQuestions: calcQs,
    otherQuestions: eligible,
    keyTerms: rng.shuffle(topic.keyTerms).slice(0, keyTermCount(settings.length)),
    vars,
    calc,
    templateId: template.id,
    figureRanges: Object.fromEntries(Object.entries(template.figures ?? {}).map(([k, r]) => [k, { min: r.min, max: r.max, step: r.step }])),
  });
  return { scenario, notice };
}
