"use client";

import { useEffect, useState } from "react";
import s from "./trial-scorecard.module.css";

const cases = ["Orange Grove bungalow", "Valley View duplex"] as const;
const methods = ["Usual workflow", "Sangam"] as const;
const verdicts = {
  correct: "Correct and explained unaided",
  assisted: "Correct with help",
  incomplete: "Incorrect or incomplete",
  unsupported: "Recommended an unsupported handoff",
};
type Verdict = keyof typeof verdicts;
type Run = { seconds: string; verdict: Verdict | "" };
type Trial = { runs: Run[]; task: string; price: string; nextTrial: string };
const storageKey = "sangam:dev:partner-trial:v1";
const emptyTrial = (): Trial => ({
  runs: Array.from({ length: cases.length * methods.length }, () => ({ seconds: "", verdict: "" })),
  task: "", price: "", nextTrial: "",
});

export function clearTrialScorecard() {
  try { window.sessionStorage.removeItem(storageKey); } catch { /* Storage is optional. */ }
}

function readSaved(): Trial {
  const trial = emptyTrial();
  const raw = window.sessionStorage.getItem(storageKey);
  if (!raw) return trial;
  const saved = JSON.parse(raw);
  if (!saved || !Array.isArray(saved.runs)) return trial;
  trial.runs = trial.runs.map((blank, i) => {
    const run = saved.runs[i];
    if (!run || typeof run.seconds !== "string" || typeof run.verdict !== "string") return blank;
    return { seconds: run.seconds, verdict: Object.hasOwn(verdicts, run.verdict) ? run.verdict as Verdict : "" };
  });
  trial.task = typeof saved.task === "string" ? saved.task : "";
  trial.price = typeof saved.price === "string" ? saved.price : "";
  trial.nextTrial = ["yes", "no", "undecided"].includes(saved.nextTrial) ? saved.nextTrial : "";
  return trial;
}

function seconds(value: string) {
  const n = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(n) && n > 0 ? n : null;
}

function timeResult(runs: Run[]) {
  const observed = runs.filter(run => seconds(run.seconds) !== null && run.verdict);
  if (observed.length !== runs.length) return `Complete timings and verdicts for all four runs (${observed.length}/4 recorded).`;
  if (runs.some(run => run.verdict !== "correct")) return "The four runs did not all reach an unaided correct decision. Timing advantage is unverified.";
  const totals = methods.map((_, i) => Number(runs[i].seconds) + Number(runs[2 + i].seconds));
  if (!totals.every(Number.isSafeInteger)) return "The time totals exceed the supported range. Check the recorded seconds.";
  const [usual, sangam] = totals;
  const delta = usual - sangam;
  const comparison = delta === 0 ? "Both workflows took the same time." :
    `Sangam took ${Math.abs(delta)} second${Math.abs(delta) === 1 ? "" : "s"} ${delta > 0 ? "less" : "more"}.`;
  return `${comparison} The two cases took ${usual}s in the usual workflow and ${sangam}s in Sangam.`;
}

function statedPrice(value: string) {
  const n = Number(value);
  return /^\d+(?:\.\d{1,2})?$/.test(value) && Number.isSafeInteger(Math.round(n * 100)) ? n : null;
}

function download(trial: Trial, timing: string) {
  const lines = ["Sangam partner trial scorecard", "Fictional Inland Empire cases · tester-reported observations", ""];
  cases.forEach((name, i) => {
    lines.push(name);
    methods.forEach((method, j) => {
      const run = trial.runs[i * methods.length + j];
      const duration = seconds(run.seconds);
      lines.push(`  ${method}: ${duration === null ? "time unrecorded or invalid" : duration + "s"} · ${run.verdict ? verdicts[run.verdict] : "unreviewed"}`);
    });
  });
  const price = statedPrice(trial.price);
  lines.push("", timing, "", "Tester's stated interest", "Task to replace: " + (trial.task.trim() || "unanswered"),
    "Monthly software price (USD): " + (price === null ? "unanswered or invalid" : "$" + price.toFixed(2)),
    "Would test with permitted records: " + (trial.nextTrial || "unanswered"));
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = "sangam-partner-trial.txt";
  document.body.appendChild(link); link.click(); link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function TrialScorecard() {
  const [trial, setTrial] = useState(emptyTrial);
  const [loaded, setLoaded] = useState(false);
  const [canSave, setCanSave] = useState(true);
  useEffect(() => {
    try { setTrial(readSaved()); } catch { setCanSave(false); }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded || !canSave) return;
    try { window.sessionStorage.setItem(storageKey, JSON.stringify(trial)); } catch { setCanSave(false); }
  }, [loaded, trial, canSave]);

  function updateRun(index: number, patch: Partial<Run>) {
    setTrial(previous => ({ ...previous, runs: previous.runs.map((run, i) => i === index ? { ...run, ...patch } : run) }));
  }
  const result = timeResult(trial.runs);
  return <details className={s.card}>
    <summary>Trial scorecard</summary>
    <div className={s.content}>
      <p>Time the same two decisions in your usual workflow and in Sangam. Start with the usual workflow for the bungalow. Start with Sangam for the duplex. Include setup time and stop when you can explain the buyer price, who fits and what changes after the repair estimate rises.</p>
      <details className={s.key}>
        <summary>Case inputs and reviewer key</summary>
        <p>Use $5,000 in operator costs and a $15,000 target net margin for each case. The bungalow seller price is $400,000, with repairs revised from $42,000 to $55,000. The duplex seller price is $370,000, with repairs revised from $30,000 to $45,000.</p>
        <p>For the reviewer, the bungalow needs a $420,000 buyer price and initially fits Citrus House Co. The duplex needs $390,000 and initially fits Valley Duplex Group. Each revised estimate exceeds that buyer’s repair limit by $5,000. Neither revised case fits anyone on the sample list.</p>
      </details>
      {cases.map((name, i) => <fieldset key={name} className={s.case}>
        <legend>{name}</legend>
        <div className={s.pair}>{methods.map((method, j) => {
          const index = i * methods.length + j;
          const run = trial.runs[index];
          return <div className={s.method} key={method}>
            <label>{method} seconds<input type="number" inputMode="numeric" min="1" step="1" value={run.seconds}
              onChange={e => updateRun(index, { seconds: e.target.value })} /></label>
            {run.seconds && seconds(run.seconds) === null && <small>Enter whole seconds greater than zero.</small>}
            <label>{method} verdict<select value={run.verdict} onChange={e => updateRun(index, { verdict: e.target.value as Run["verdict"] })}>
              <option value="">Choose a verdict</option>
              {Object.entries(verdicts).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select></label>
          </div>;
        })}</div>
      </fieldset>)}
      <p className={s.result} role="status">{result}</p>
      <fieldset className={s.case}>
        <legend>Would you use this again?</legend>
        <p>Optional. Record what the tester said about a month of software access.</p>
        <label>Task this would replace<input type="text" maxLength={400} value={trial.task}
          onChange={e => setTrial({ ...trial, task: e.target.value })} /></label>
        <div className={s.pair}>
          <label>Monthly price you would pay (USD)<input type="number" inputMode="decimal" min="0" step="0.01" value={trial.price}
            onChange={e => setTrial({ ...trial, price: e.target.value })} /></label>
          <label>Would you test with your own permitted records?<select value={trial.nextTrial} onChange={e => setTrial({ ...trial, nextTrial: e.target.value })}>
            <option value="">Unanswered</option><option value="yes">Yes</option><option value="no">No</option><option value="undecided">Undecided</option>
          </select></label>
        </div>
        {trial.price && statedPrice(trial.price) === null && <small>Enter zero or a positive amount with up to two decimal places.</small>}
      </fieldset>
      <p className={s.note}>{canSave ? "Entries stay in this browser tab for this session. Download a copy to keep your observations." : "Tab storage is unavailable. Download a copy before leaving this worksheet."}</p>
      <button type="button" disabled={!loaded} onClick={() => download(trial, result)}>Download trial scorecard</button>
    </div>
  </details>;
}
