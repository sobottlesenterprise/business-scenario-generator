"use client";

import { totalMarks } from "@/lib/build";
import { fill } from "@/lib/template";
import { LEVEL_LABELS, type Scenario } from "@/lib/types";
import { AnswerText, Paragraphs, TableView } from "./ScenarioView";

/** Printed only (hidden on screen). Student copy has answer space; teacher copy has the marking scheme. */
export default function PrintView({ scenario: s, withAnswers }: { scenario: Scenario; withAnswers: boolean }) {
  const v = s.vars;
  return (
    <div className="print-only print-sheet">
      <header className="print-head">
        <div>
          <h1>{fill(s.title, v)}</h1>
          <p>
            {LEVEL_LABELS[s.settings.level]}, {s.topicName}. Total: {totalMarks(s)} marks.
            {withAnswers && <strong> Teacher copy with marking scheme.</strong>}
          </p>
        </div>
        {!withAnswers && (
          <div className="name-lines">
            <span>Name: ______________________</span>
            <span>Class: ________</span>
          </div>
        )}
      </header>
      <p className="print-business">
        <strong>{s.business.name}</strong>, {s.business.type.toLowerCase()} in {s.business.location}
      </p>
      <Paragraphs text={fill(s.scenario, v)} />
      {s.tables.map((t, i) => (
        <TableView key={i} table={t} vars={v} withAnswers={withAnswers} />
      ))}
      <h2>Questions</h2>
      <ol className="print-questions">
        {s.questions.map((q) => (
          <li key={q.id}>
            <p>
              {fill(q.text, v)} <span className="print-marks">({q.marks} marks)</span>
            </p>
            {withAnswers ? (
              <div className="answer">
                <AnswerText text={fill(s.markingScheme.find((m) => m.questionId === q.id)?.answer ?? "", v)} />
              </div>
            ) : (
              <div className="write-space" style={{ height: `${Math.min(10, 2 + q.marks / 3)}em` }} aria-hidden="true" />
            )}
          </li>
        ))}
      </ol>
      <h2>Key terms</h2>
      <dl className="print-terms">
        {s.keyTerms.map((k, i) => (
          <div key={i}>
            <dt>{k.term}</dt>
            <dd>{k.definition}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
