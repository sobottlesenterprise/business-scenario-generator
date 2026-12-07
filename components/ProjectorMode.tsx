"use client";

import { useEffect, useRef, useState } from "react";
import { fill } from "@/lib/template";
import type { Scenario } from "@/lib/types";
import { AnswerText, Paragraphs, TableView } from "./ScenarioView";

const SIZES = [22, 26, 30, 36, 42];

export default function ProjectorMode({ scenario: s, onClose }: { scenario: Scenario; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [answers, setAnswers] = useState(false);
  const [size, setSize] = useState(2);
  const [view, setView] = useState<"case" | "questions">("case");
  const v = s.vars;

  useEffect(() => {
    const el = ref.current;
    el?.focus();
    el?.requestFullscreen?.().catch(() => {
      /* full screen not allowed – the overlay still fills the window */
    });
    const onFs = () => {
      if (!document.fullscreenElement) onClose();
    };
    document.addEventListener("fullscreenchange", onFs);
    return () => {
      document.removeEventListener("fullscreenchange", onFs);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [onClose]);

  const onKey = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === "BUTTON" && (e.key === " " || e.key === "Enter")) return;
    if (e.key === "Escape") onClose();
    else if (e.key.toLowerCase() === "a") setAnswers((x) => !x);
    else if (e.key === "+" || e.key === "=") setSize((x) => Math.min(SIZES.length - 1, x + 1));
    else if (e.key === "-") setSize((x) => Math.max(0, x - 1));
    else if (e.key === "ArrowRight") setView("questions");
    else if (e.key === "ArrowLeft") setView("case");
  };

  return (
    <div
      className="projector"
      ref={ref}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Projector mode"
      onKeyDown={onKey}
      style={{ fontSize: `${SIZES[size]}px` }}
    >
      <div className="proj-bar">
        <div className="proj-tabs" role="group" aria-label="Show">
          <button type="button" aria-pressed={view === "case"} onClick={() => setView("case")}>
            Case study
          </button>
          <button type="button" aria-pressed={view === "questions"} onClick={() => setView("questions")}>
            Questions
          </button>
        </div>
        <div className="proj-tools">
          <button type="button" aria-pressed={answers} onClick={() => setAnswers((x) => !x)}>
            {answers ? "Hide answers" : "Show answers"} <kbd>A</kbd>
          </button>
          <button type="button" onClick={() => setSize((x) => Math.max(0, x - 1))} aria-label="Smaller text">
            A−
          </button>
          <button type="button" onClick={() => setSize((x) => Math.min(SIZES.length - 1, x + 1))} aria-label="Larger text">
            A+
          </button>
          <button type="button" onClick={onClose}>
            Close <kbd>Esc</kbd>
          </button>
        </div>
      </div>
      <div className="proj-content">
        <h1>{fill(s.title, v)}</h1>
        {view === "case" ? (
          <>
            <Paragraphs text={fill(s.scenario, v)} />
            {s.tables.map((t, i) => (
              <TableView key={i} table={t} vars={v} withAnswers={answers} />
            ))}
          </>
        ) : (
          <ol className="proj-questions">
            {s.questions.map((q) => (
              <li key={q.id}>
                <p>
                  {fill(q.text, v)} <span className="proj-marks">({q.marks} marks)</span>
                </p>
                {answers && (
                  <div className="answer">
                    <AnswerText text={fill(s.markingScheme.find((m) => m.questionId === q.id)?.answer ?? "", v)} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
