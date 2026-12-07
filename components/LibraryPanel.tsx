"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { mergeImported, type SavedScenario } from "@/lib/library";
import { fill } from "@/lib/template";
import { LEVEL_LABELS } from "@/lib/types";
import type { Scenario } from "@/lib/types";

interface Props {
  items: SavedScenario[];
  onClose: () => void;
  onOpen: (s: Scenario) => void;
  onChange: (items: SavedScenario[]) => void;
}

function searchText(s: Scenario): string {
  return [fill(s.title, s.vars), s.business.name, s.business.type, s.business.location, s.topicName, LEVEL_LABELS[s.settings.level], fill(s.scenario, s.vars), ...s.questions.map((q) => fill(q.text, s.vars))]
    .join(" ")
    .toLowerCase();
}

export default function LibraryPanel({ items, onClose, onOpen, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  useEffect(() => {
    const d = dialog.current;
    if (d && !d.open) d.showModal();
  }, []);

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((x) => {
      const t = searchText(x.scenario);
      return words.every((w) => t.includes(w));
    });
  }, [items, q]);

  const exportLib = () => {
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `scenario-library-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importLib = async (f: File) => {
    try {
      onChange(mergeImported(items, JSON.parse(await f.text())));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read that file.");
    }
  };

  return (
    <dialog ref={dialog} className="library" aria-labelledby="lib-title" onClose={onClose}>
      <div className="lib-head">
        <h2 id="lib-title">My library</h2>
        <button type="button" onClick={() => dialog.current?.close()}>
          Close
        </button>
      </div>
      <label htmlFor="lib-search" className="sr-only">
        Search saved scenarios
      </label>
      <input
        id="lib-search"
        type="search"
        className="lib-search"
        placeholder="Search by topic, business, town or any word…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus
      />
      {error && (
        <p className="message message-error" role="alert">
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <p className="lib-empty">Nothing saved yet. Generate a scenario and press “Save to library” to keep it here.</p>
      ) : results.length === 0 ? (
        <p className="lib-empty">No saved scenarios match “{q}”.</p>
      ) : (
        <ul className="lib-list">
          {results.map(({ scenario: s, savedAt }) => (
            <li key={s.id}>
              <div>
                <p className="lib-title">{fill(s.title, s.vars)}</p>
                <p className="lib-meta">
                  {s.topicName}, {LEVEL_LABELS[s.settings.level]}. {s.business.name}, {s.business.location}. Saved {new Date(savedAt).toLocaleDateString("en-IE")}
                </p>
              </div>
              <div className="lib-actions">
                <button type="button" onClick={() => onOpen(s)}>
                  Open
                </button>
                {pendingDelete === s.id ? (
                  <>
                    <button type="button" className="btn-remove" onClick={() => onChange(items.filter((x) => x.scenario.id !== s.id))}>
                      Confirm delete
                    </button>
                    <button type="button" onClick={() => setPendingDelete(null)}>
                      Keep
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn-remove" onClick={() => setPendingDelete(s.id)} aria-label={`Delete ${fill(s.title, s.vars)}`}>
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="lib-foot">
        <p>Saved in this browser only. Download a copy to move it to another computer.</p>
        <div>
          <button type="button" onClick={exportLib} disabled={!items.length}>
            Download library
          </button>
          <button type="button" onClick={() => file.current?.click()}>
            Import library
          </button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) importLib(f);
              e.target.value = "";
            }}
          />
        </div>
      </div>
    </dialog>
  );
}
