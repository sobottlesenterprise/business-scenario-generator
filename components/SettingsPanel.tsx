"use client";

import { topicGroups, TOPIC_BY_ID } from "@/lib/topics";
import { LENGTH_LABELS, LEVEL_LABELS, type Length, type Level, type Settings } from "@/lib/types";
import type { Status } from "./App";

interface Props {
  settings: Settings;
  onChange: (s: Settings) => void;
  onGenerate: () => void;
  loading: boolean;
  status: Status | null;
  accessCode: string;
  onAccessCode: (c: string) => void;
  onOpenLibrary: () => void;
  libraryCount: number;
}

const TWIST_EXAMPLES = ["set in a Cork coffee shop", "a family farm in Co. Mayo", "a GAA club fundraiser", "an online gaming start-up"];

export default function SettingsPanel(p: Props) {
  const { settings: s, onChange } = p;
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => onChange({ ...s, [k]: v });
  const topic = TOPIC_BY_ID[s.topic];

  return (
    <aside className="settings" aria-label="Scenario settings">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          p.onGenerate();
        }}
      >
        <fieldset className="seg">
          <legend>Level</legend>
          {(Object.keys(LEVEL_LABELS) as Level[]).map((l) => (
            <label key={l} className={s.level === l ? "on" : ""}>
              <input type="radio" name="level" value={l} checked={s.level === l} onChange={() => set("level", l)} />
              {LEVEL_LABELS[l]}
            </label>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor="topic">Topic</label>
          <select id="topic" value={s.topic} onChange={(e) => set("topic", e.target.value)}>
            {topicGroups().map((g) => (
              <optgroup key={g.unit} label={g.unit}>
                {g.topics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {topic?.engine && <p className="hint">Includes calculations. Figures and answers are worked out by the app, not guessed.</p>}
        </div>

        <fieldset className="seg">
          <legend>Length</legend>
          {(Object.keys(LENGTH_LABELS) as Length[]).map((l) => (
            <label key={l} className={s.length === l ? "on" : ""}>
              <input type="radio" name="length" value={l} checked={s.length === l} onChange={() => set("length", l)} />
              {LENGTH_LABELS[l]}
            </label>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor="qcount">
            Number of questions <output htmlFor="qcount">{s.questionCount}</output>
          </label>
          <input
            id="qcount"
            type="range"
            min={3}
            max={8}
            step={1}
            value={s.questionCount}
            onChange={(e) => set("questionCount", Number(e.target.value))}
            aria-valuetext={`${s.questionCount} questions`}
          />
          <div className="range-ends" aria-hidden="true">
            <span>3</span>
            <span>8</span>
          </div>
        </div>

        <div className="field">
          <label htmlFor="twist">Custom twist (optional)</label>
          <input
            id="twist"
            type="text"
            maxLength={300}
            value={s.twist}
            placeholder={`e.g. ${TWIST_EXAMPLES[0]}`}
            onChange={(e) => set("twist", e.target.value)}
            aria-describedby="twist-hint"
          />
          <p className="hint" id="twist-hint">
            Try: {TWIST_EXAMPLES.slice(1).map((x, i) => (
              <button type="button" key={x} className="linkish" onClick={() => set("twist", x)}>
                {x}
                {i < TWIST_EXAMPLES.length - 2 ? "," : ""}
              </button>
            ))}
          </p>
        </div>

        <div className="field">
          <label className="check">
            <input type="checkbox" checked={s.mode === "offline"} onChange={(e) => set("mode", e.target.checked ? "offline" : "auto")} />
            Use the offline bank only
          </label>
          <p className="hint">
            {p.status === null
              ? "Checking for AI…"
              : p.status.ai
                ? s.mode === "offline"
                  ? "AI is available but switched off."
                  : "AI writing is on. Takes about 20–40 seconds."
                : "No API key set, so the offline bank is used. It's instant."}
          </p>
        </div>

        {p.status?.ai && p.status.accessCodeRequired && s.mode !== "offline" && (
          <div className="field">
            <label htmlFor="code">Access code</label>
            <input id="code" type="password" value={p.accessCode} onChange={(e) => p.onAccessCode(e.target.value)} autoComplete="off" />
          </div>
        )}

        <button type="submit" className="btn-generate" disabled={p.loading}>
          {p.loading ? "Writing…" : "Generate scenario"}
        </button>
      </form>

      <button type="button" className="btn-library" onClick={p.onOpenLibrary}>
        My library ({p.libraryCount})
      </button>
    </aside>
  );
}
