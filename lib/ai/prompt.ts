import type { CalcQuestion, CalcResult } from "../calc/types";
import { formatVar } from "../format";
import { marksFor } from "../marks";
import type { Topic } from "../topics";
import { LENGTH_LABELS, LEVEL_LABELS, type Settings } from "../types";
import { keyTermCount } from "../build";

export const SYSTEM_PROMPT = `You are an experienced Irish secondary-school Business teacher and State Examinations Commission (SEC) examiner. You write realistic case studies for Junior Cycle Business Studies and Leaving Certificate Business classes in Ireland.

Your case studies:
- feature a fictional Irish business and fictional people (never real companies, brands or public figures), set in a real Irish town or county;
- use Irish/British English spelling, euro (€) and Irish institutions, laws and supports that are current and correct for the syllabus (e.g. Local Enterprise Office, Enterprise Ireland, CCPC, WRC, Labour Court, Consumer Rights Act 2022, Companies Act 2014);
- include a diverse, inclusive mix of names that reflects modern Ireland, and avoid gendered pronouns where a name works just as well;
- are suitable for teenagers: no alcohol-heavy, violent or upsetting content beyond normal business situations;
- plant clear, specific details in the text that each question can be answered from, as in a Leaving Certificate Applied Business Question (ABQ);
- come with a marking scheme in the SEC style: the points expected, how the marks split (e.g. "2 points × 5 marks: 2 for the point, 3 for explanation linked to the case"), and a short sample answer that refers to the case.

Numbers rule (important): figures are generated and calculated by software, not by you. Never write a money amount, percentage or quantity as a plain number. Every figure must be a placeholder in double curly braces: either one of the given figures (e.g. {{be_price}}) or a new figure you declare in "figures" with a key starting with x_ (e.g. {{x_loan}}). Years, ages and small counts written as words (e.g. "three shops", "four staff") are fine. Never perform arithmetic in your answers – calculation questions and their answers are supplied separately.`;

function lengthGuide(length: Settings["length"]): string {
  switch (length) {
    case "short":
      return "80–120 words in a single paragraph – a quick 5-minute starter.";
    case "medium":
      return "180–260 words in 2–3 paragraphs – a class task.";
    case "long":
      return "350–480 words in 3–5 paragraphs – exam-style Applied Business Question; each paragraph should give evidence needed for specific questions.";
  }
}

export function buildUserPrompt(opts: {
  settings: Settings;
  topic: Topic;
  writtenQuestions: number;
  calc?: { result: CalcResult; selected: CalcQuestion[] };
  retryErrors?: string[];
}): string {
  const { settings, topic, writtenQuestions, calc } = opts;
  const marks = (["Easy", "Medium", "Hard"] as const).map((d) => `${d} = ${marksFor(settings.level, settings.length, d)} marks`).join(", ");
  const lines: string[] = [
    `Write one case study.`,
    ``,
    `Level: ${LEVEL_LABELS[settings.level]}`,
    `Topic: ${topic.name} (${topic.unit})`,
    `What this topic covers on the syllabus: ${topic.syllabusNotes}`,
    `Length of the scenario text: ${LENGTH_LABELS[settings.length]} – ${lengthGuide(settings.length)}`,
  ];
  if (settings.twist.trim()) lines.push(`Teacher's custom twist (follow it as long as it suits a school classroom): "${settings.twist.trim().slice(0, 300)}"`);

  if (calc) {
    lines.push(
      ``,
      `This is a numeric topic. These figures have already been generated and are fixed. Mention them in the scenario using their placeholders exactly (do not write the numbers). Choose a business for which these figures are realistic:`,
      ...calc.result.factSheet.map((f) => `- {{${f.key}}} = ${formatVar(calc.result.vars[f.key])} – ${f.meaning}`),
      `A data table with all of these figures will be printed directly under your scenario text, so the text should introduce the situation and refer to "the information below".`,
      `Fill in "labels" so the tables read naturally for your business (the unit of output, the capital item, the grant/once-off receipt, the insured asset, as relevant).`,
      ``,
      `These calculation questions are already included (do NOT repeat them or ask any other calculation):`,
      ...calc.selected.map((q, i) => `${i + 1}. ${q.text}`),
      ``,
      `Write exactly ${writtenQuestions} further written (non-calculation) question(s) about ${topic.name} that use the case – e.g. explain, discuss, evaluate, recommend.`,
    );
  } else {
    lines.push(
      ``,
      `Write exactly ${writtenQuestions} questions about ${topic.name} that are answered from the case. Do not set calculation questions. Set "labels" fields to empty strings.`,
    );
  }
  lines.push(
    `Grade the questions by difficulty (a mix of Easy, Medium and Hard suited to ${LEVEL_LABELS[settings.level]}; Hard questions use command words like evaluate, discuss, recommend). Use these marks exactly: ${marks}.`,
    `In "markingScheme" give one entry per question you wrote (question numbers 1 to ${writtenQuestions}, in the order of your "questions" array).`,
    `Give exactly ${keyTermCount(settings.length)} key terms for ${topic.name} with short, accurate, student-friendly definitions.`,
    `Refer to the business by name or with {{business}}.`,
  );
  if (opts.retryErrors?.length) {
    lines.push(``, `Your previous attempt was rejected for these reasons – fix all of them:`, ...opts.retryErrors.map((e) => `- ${e}`));
  }
  return lines.join("\n");
}
