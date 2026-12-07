"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toPlainText } from "@/lib/exportText";
import { loadLibrary, saveLibrary, upsert, type SavedScenario } from "@/lib/library";
import { generateOffline } from "@/lib/offline/generate";
import { rerollNumbers } from "@/lib/reroll";
import { DEFAULT_SETTINGS } from "@/lib/settings";
import type { Scenario, Settings } from "@/lib/types";
import LibraryPanel from "./LibraryPanel";
import PrintView from "./PrintView";
import ProjectorMode from "./ProjectorMode";
import ScenarioView from "./ScenarioView";
import SettingsPanel from "./SettingsPanel";

export interface Status {
  ai: boolean;
  model?: string;
  accessCodeRequired?: boolean;
}

const SETTINGS_KEY = "bsg.settings.v1";
const CODE_KEY = "bsg.accessCode";
const CURRENT_KEY = "bsg.current.v1";

type Message = { kind: "info" | "error"; text: string } | null;

async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [status, setStatus] = useState<Status | null>(null);
  const [accessCode, setAccessCode] = useState("");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [showAnswers, setShowAnswers] = useState(false);
  const [editing, setEditing] = useState(false);
  const [library, setLibrary] = useState<SavedScenario[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [projector, setProjector] = useState(false);
  const [printMode, setPrintMode] = useState<"student" | "teacher" | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Restore settings, the last scenario and the library from this browser.
  useEffect(() => {
    try {
      const s = localStorage.getItem(SETTINGS_KEY);
      if (s) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(s) });
      const c = localStorage.getItem(CURRENT_KEY);
      if (c) setScenario(JSON.parse(c));
      setAccessCode(localStorage.getItem(CODE_KEY) ?? "");
    } catch {
      /* ignore corrupt storage */
    }
    setLibrary(loadLibrary());
    fetch("/api/status")
      .then((r) => (r.ok ? r.json() : { ai: false }))
      .then(setStatus)
      .catch(() => setStatus({ ai: false }));
  }, []);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    if (scenario) localStorage.setItem(CURRENT_KEY, JSON.stringify(scenario));
  }, [scenario]);
  useEffect(() => {
    localStorage.setItem(CODE_KEY, accessCode);
  }, [accessCode]);

  // Print: render the print view with/without answers, then open the browser's print dialog.
  useEffect(() => {
    if (!printMode) return;
    const done = () => setPrintMode(null);
    window.addEventListener("afterprint", done, { once: true });
    const t = window.setTimeout(() => window.print(), 50);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("afterprint", done);
    };
  }, [printMode]);

  const show = useCallback((s: Scenario, info?: string) => {
    setScenario(s);
    setShowAnswers(false);
    setEditing(false);
    setMessage(info ? { kind: "info", text: info } : null);
    requestAnimationFrame(() => sheetRef.current?.focus());
  }, []);

  const generate = useCallback(
    async (opts: { avoidTemplate?: string } = {}) => {
      setLoading(true);
      setMessage(null);
      try {
        if (settings.mode === "auto" && status?.ai) {
          try {
            const res = await fetch("/api/generate", {
              method: "POST",
              headers: { "Content-Type": "application/json", ...(accessCode ? { "x-access-code": accessCode } : {}) },
              body: JSON.stringify(settings),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.scenario) throw new Error(data.error ?? `Server error ${res.status}`);
            show(data.scenario);
            return;
          } catch (err) {
            const { scenario: s } = generateOffline(settings, undefined, opts.avoidTemplate);
            show(s, `The AI couldn't make this one (${err instanceof Error ? err.message : "unknown error"}), so here is a scenario from the offline bank.`);
            return;
          }
        }
        const { scenario: s, notice } = generateOffline(settings, undefined, opts.avoidTemplate);
        show(s, notice);
      } catch (err) {
        setMessage({ kind: "error", text: err instanceof Error ? err.message : "Something went wrong." });
      } finally {
        setLoading(false);
      }
    },
    [settings, status, accessCode, show],
  );

  const newNumbers = () => {
    if (!scenario) return;
    setScenario(rerollNumbers(scenario));
    setMessage({ kind: "info", text: "New figures drawn. All calculated answers have been worked out again." });
  };

  const save = () => {
    if (!scenario) return;
    const next = upsert(library, scenario);
    setLibrary(next);
    saveLibrary(next);
    setMessage({ kind: "info", text: "Saved to your library on this computer." });
  };

  const copy = async (withAnswers: boolean) => {
    if (!scenario) return;
    await copyText(toPlainText(scenario, withAnswers));
    setMessage({ kind: "info", text: withAnswers ? "Copied with the marking scheme." : "Copied the student version (no answers)." });
  };

  const isSaved = !!scenario && library.some((x) => x.scenario.id === scenario.id);

  return (
    <>
      <div className="app no-print">
        <header className="masthead">
          <h1>Business Scenario Generator</h1>
          <p>Irish case studies with questions and marking schemes, ready for class.</p>
        </header>

        <div className="layout">
          <SettingsPanel
            settings={settings}
            onChange={setSettings}
            onGenerate={() => generate()}
            loading={loading}
            status={status}
            accessCode={accessCode}
            onAccessCode={setAccessCode}
            onOpenLibrary={() => setLibraryOpen(true)}
            libraryCount={library.length}
          />

          <main className="workspace" aria-busy={loading}>
            <div role="status" aria-live="polite" className="sr-live">
              {loading ? "Writing your scenario…" : ""}
            </div>
            {message && (
              <p className={`message message-${message.kind}`} role={message.kind === "error" ? "alert" : undefined}>
                {message.text}
                <button type="button" className="message-close" onClick={() => setMessage(null)} aria-label="Dismiss message">
                  ×
                </button>
              </p>
            )}

            {scenario ? (
              <>
                <div className="toolbar" role="toolbar" aria-label="Scenario tools">
                  <div className="tool-group">
                    <button type="button" onClick={() => generate({ avoidTemplate: scenario.templateId })} disabled={loading}>
                      Regenerate
                    </button>
                    <button type="button" onClick={newNumbers} disabled={loading} title="Keep the words, change the figures">
                      New numbers only
                    </button>
                    <button type="button" aria-pressed={editing} onClick={() => setEditing((e) => !e)}>
                      {editing ? "Done editing" : "Edit text"}
                    </button>
                  </div>
                  <div className="tool-group">
                    <button type="button" onClick={save}>
                      {isSaved ? "Update in library" : "Save to library"}
                    </button>
                    <button type="button" onClick={() => copy(false)}>
                      Copy
                    </button>
                    <button type="button" onClick={() => copy(true)}>
                      Copy with answers
                    </button>
                  </div>
                  <div className="tool-group">
                    <button type="button" onClick={() => setPrintMode("student")}>
                      Print student copy
                    </button>
                    <button type="button" onClick={() => setPrintMode("teacher")}>
                      Print teacher copy
                    </button>
                    <button type="button" className="btn-strong" onClick={() => setProjector(true)}>
                      Projector mode
                    </button>
                  </div>
                </div>

                <ScenarioView
                  ref={sheetRef}
                  scenario={scenario}
                  onChange={setScenario}
                  editing={editing}
                  showAnswers={showAnswers}
                  onToggleAnswers={() => setShowAnswers((v) => !v)}
                  loading={loading}
                />
              </>
            ) : (
              <div className="empty">
                <h2>Pick a topic and level, then press Generate.</h2>
                <p>
                  You'll get a case study about a fictional Irish business, graded questions with marks, a hidden marking scheme and the key terms for
                  the topic. Break-even, cash flow, ratio and insurance figures are calculated, so the answers always add up.
                </p>
                <p>
                  {status === null
                    ? "Checking whether AI writing is available…"
                    : status.ai
                      ? "AI writing is switched on. If it isn't available, the built-in bank of 20 scenarios is used instead."
                      : "Using the built-in bank of 20 scenarios (no API key set). Every scenario gets new names, places and figures."}
                </p>
              </div>
            )}
          </main>
        </div>
      </div>

      {scenario && printMode && <PrintView scenario={scenario} withAnswers={printMode === "teacher"} />}

      {libraryOpen && (
        <LibraryPanel
          items={library}
          onClose={() => setLibraryOpen(false)}
          onOpen={(s) => {
            show(s);
            setLibraryOpen(false);
          }}
          onChange={(items) => {
            setLibrary(items);
            saveLibrary(items);
          }}
        />
      )}

      {projector && scenario && <ProjectorMode scenario={scenario} onClose={() => setProjector(false)} />}
    </>
  );
}
