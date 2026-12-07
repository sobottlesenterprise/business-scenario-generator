"use client";

import { Fragment, useId, type Ref } from "react";
import { totalMarks } from "@/lib/build";
import { fill, unfill } from "@/lib/template";
import { LENGTH_LABELS, LEVEL_LABELS, type DataTable, type Difficulty, type Scenario, type Vars } from "@/lib/types";

interface Props {
  scenario: Scenario;
  onChange: (s: Scenario) => void;
  editing: boolean;
  showAnswers: boolean;
  onToggleAnswers: () => void;
  loading: boolean;
  ref?: Ref<HTMLDivElement>;
}

/** Shows rendered text; in edit mode a textarea whose edits are mapped back to {{placeholders}}. */
function Editable(props: {
  value: string;
  vars: Vars;
  editing: boolean;
  onChange: (v: string) => void;
  label: string;
  multiline?: boolean;
  as?: "p" | "span" | "div";
  className?: string;
}) {
  const shown = fill(props.value, props.vars);
  if (!props.editing) {
    const Tag = props.as ?? "span";
    return <Tag className={props.className}>{shown}</Tag>;
  }
  if (!props.multiline) {
    return <input className="edit-input" aria-label={props.label} value={shown} onChange={(e) => props.onChange(unfill(e.target.value, props.vars))} />;
  }
  const rows = Math.max(2, Math.ceil(shown.length / 70) + (shown.match(/\n/g)?.length ?? 0));
  return <textarea className="edit-area" aria-label={props.label} rows={rows} value={shown} onChange={(e) => props.onChange(unfill(e.target.value, props.vars))} />;
}

export function Paragraphs({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {text.split(/\n{2,}/).map((p, i) => (
        <p key={i} className={className}>
          {p}
        </p>
      ))}
    </>
  );
}

/** Answer text keeps its line breaks (workings are laid out line by line). */
export function AnswerText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <span key={i} className={line.startsWith("•") ? "ans-line bullet" : "ans-line"}>
          {line}
        </span>
      ))}
    </>
  );
}

export function TableView({ table, vars, withAnswers }: { table: DataTable; vars: Vars; withAnswers: boolean }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption>{fill(table.title, vars)}</caption>
        <thead>
          <tr>
            {table.headers.map((h, i) => (
              <th key={i} scope="col">
                {fill(h, vars)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, ri) => (
            <tr key={ri} className={r.bold ? "row-bold" : undefined}>
              {r.cells.map((c, ci) => {
                const hidden = r.hide?.includes(ci);
                const content = fill(c, vars);
                if (ci === 0)
                  return (
                    <th key={ci} scope="row">
                      {content}
                    </th>
                  );
                return (
                  <td key={ci} className={hidden ? (withAnswers ? "cell-answer" : "cell-blank") : undefined}>
                    {hidden && !withAnswers ? <span className="sr-only">to be calculated</span> : content}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const DIFFS: Difficulty[] = ["Easy", "Medium", "Hard"];

export default function ScenarioView({ scenario: s, onChange, editing, showAnswers, onToggleAnswers, loading, ref }: Props) {
  const uid = useId();
  const v = s.vars;
  const patch = (p: Partial<Scenario>) => onChange({ ...s, ...p });
  const answerFor = (qid: string) => s.markingScheme.find((m) => m.questionId === qid)?.answer ?? "";
  const setAnswer = (qid: string, answer: string) =>
    patch({
      markingScheme: s.markingScheme.some((m) => m.questionId === qid)
        ? s.markingScheme.map((m) => (m.questionId === qid ? { ...m, answer } : m))
        : [...s.markingScheme, { questionId: qid, answer }],
    });
  const removeQuestion = (qid: string) =>
    patch({ questions: s.questions.filter((q) => q.id !== qid), markingScheme: s.markingScheme.filter((m) => m.questionId !== qid) });
  const addQuestion = () => {
    const id = `q${Date.now().toString(36)}`;
    patch({ questions: [...s.questions, { id, text: "New question", marks: 10, difficulty: "Medium" }], markingScheme: [...s.markingScheme, { questionId: id, answer: "Sample answer" }] });
  };
  const setBusinessName = (name: string) => {
    const vars = v.business ? { ...v, business: { ...v.business, value: name } } : v;
    patch({ business: { ...s.business, name }, vars });
  };

  return (
    <article className={`sheet${loading ? " is-loading" : ""}${editing ? " is-editing" : ""}`} ref={ref} tabIndex={-1} aria-labelledby={`${uid}-title`}>
      <header className="sheet-head">
        <p className="sheet-meta">
          <span>{LEVEL_LABELS[s.settings.level]}</span>
          <span>{s.topicName}</span>
          <span>{LENGTH_LABELS[s.settings.length]}</span>
          <span>{totalMarks(s)} marks</span>
          <span className={`source source-${s.source}`}>{s.source === "ai" ? "Written by AI" : "Offline bank"}</span>
        </p>
        <h2 id={`${uid}-title`}>
          <Editable value={s.title} vars={v} editing={editing} label="Title" onChange={(title) => patch({ title })} />
        </h2>
        <p className="business-line">
          {editing ? (
            <>
              <input className="edit-input" aria-label="Business name" value={s.business.name} onChange={(e) => setBusinessName(e.target.value)} />
              <input className="edit-input" aria-label="Business type" value={s.business.type} onChange={(e) => patch({ business: { ...s.business, type: e.target.value } })} />
              <input className="edit-input" aria-label="Location" value={s.business.location} onChange={(e) => patch({ business: { ...s.business, location: e.target.value } })} />
            </>
          ) : (
            <span>
              <strong>{s.business.name}</strong>, {s.business.type.toLowerCase()} in {s.business.location}
            </span>
          )}
        </p>
      </header>

      <section className="case" aria-label="Case study">
        {editing ? (
          <Editable value={s.scenario} vars={v} editing multiline label="Scenario text" onChange={(scenario) => patch({ scenario })} />
        ) : (
          <Paragraphs text={fill(s.scenario, v)} />
        )}
        {s.tables.map((t, i) => (
          <TableView key={i} table={t} vars={v} withAnswers={showAnswers} />
        ))}
        {editing && s.tables.length > 0 && <p className="hint">Table figures are calculated. Use “New numbers only” to change them.</p>}
      </section>

      <section className="questions" aria-labelledby={`${uid}-q`}>
        <div className="questions-head">
          <h3 id={`${uid}-q`}>Questions</h3>
          <button type="button" className="btn-answers" aria-pressed={showAnswers} onClick={onToggleAnswers}>
            {showAnswers ? "Hide marking scheme" : "Show marking scheme"}
          </button>
        </div>
        <ol className="q-list">
          {s.questions.map((q, i) => {
            const isCalc = s.calcQuestionIds?.includes(q.id);
            return (
              <li key={q.id} className="q-item">
                <div className="q-row">
                  <span className="q-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <div className="q-body">
                    <Editable
                      value={q.text}
                      vars={v}
                      editing={editing}
                      multiline
                      as="p"
                      className="q-text"
                      label={`Question ${i + 1}`}
                      onChange={(text) => patch({ questions: s.questions.map((x) => (x.id === q.id ? { ...x, text } : x)) })}
                    />
                    <p className="q-tags">
                      <span className={`diff diff-${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>
                      {isCalc && <span className="calc-tag">calculated answer</span>}
                    </p>
                  </div>
                  <div className="q-marks">
                    {editing ? (
                      <>
                        <label>
                          <span className="sr-only">Marks for question {i + 1}</span>
                          <input
                            type="number"
                            min={1}
                            max={100}
                            className="edit-marks"
                            value={q.marks}
                            onChange={(e) => patch({ questions: s.questions.map((x) => (x.id === q.id ? { ...x, marks: Math.max(1, Number(e.target.value) || 1) } : x)) })}
                          />
                        </label>
                        <label>
                          <span className="sr-only">Difficulty of question {i + 1}</span>
                          <select
                            value={q.difficulty}
                            onChange={(e) => patch({ questions: s.questions.map((x) => (x.id === q.id ? { ...x, difficulty: e.target.value as Difficulty } : x)) })}
                          >
                            {DIFFS.map((d) => (
                              <option key={d}>{d}</option>
                            ))}
                          </select>
                        </label>
                        <button type="button" className="btn-remove" onClick={() => removeQuestion(q.id)} aria-label={`Remove question ${i + 1}`}>
                          Remove
                        </button>
                      </>
                    ) : (
                      <span>({q.marks} marks)</span>
                    )}
                  </div>
                </div>
                {(showAnswers || editing) && (
                  <div className="answer" aria-label={`Marking scheme for question ${i + 1}`}>
                    {editing ? (
                      <Editable value={answerFor(q.id)} vars={v} editing multiline label={`Answer for question ${i + 1}`} onChange={(a) => setAnswer(q.id, a)} />
                    ) : (
                      <AnswerText text={fill(answerFor(q.id), v)} />
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        {editing && (
          <button type="button" className="btn-add" onClick={addQuestion}>
            Add a question
          </button>
        )}
      </section>

      <section className="terms" aria-labelledby={`${uid}-terms`}>
        <h3 id={`${uid}-terms`}>Key terms</h3>
        <dl>
          {s.keyTerms.map((k, i) => (
            <Fragment key={i}>
              {editing ? (
                <div className="term-edit">
                  <input
                    className="edit-input"
                    aria-label={`Key term ${i + 1}`}
                    value={k.term}
                    onChange={(e) => patch({ keyTerms: s.keyTerms.map((x, j) => (j === i ? { ...x, term: e.target.value } : x)) })}
                  />
                  <textarea
                    className="edit-area"
                    rows={2}
                    aria-label={`Definition of ${k.term}`}
                    value={k.definition}
                    onChange={(e) => patch({ keyTerms: s.keyTerms.map((x, j) => (j === i ? { ...x, definition: e.target.value } : x)) })}
                  />
                  <button type="button" className="btn-remove" onClick={() => patch({ keyTerms: s.keyTerms.filter((_, j) => j !== i) })}>
                    Remove term
                  </button>
                </div>
              ) : (
                <div className="term">
                  <dt>
                    <mark>{k.term}</mark>
                  </dt>
                  <dd>{k.definition}</dd>
                </div>
              )}
            </Fragment>
          ))}
        </dl>
        {editing && (
          <button type="button" className="btn-add" onClick={() => patch({ keyTerms: [...s.keyTerms, { term: "New term", definition: "Definition" }] })}>
            Add a key term
          </button>
        )}
      </section>
    </article>
  );
}
