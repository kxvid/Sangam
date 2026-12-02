"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Bookmark, Building2, CheckCheck, ChevronRight, Database, Download, FileSearch, FlaskConical, Handshake, House, Layers3, MapPin, RotateCcw, SlidersHorizontal } from "lucide-react";
import s from "./pilot-lab.module.css";

const facts = {
  tax: { label: "Tax delinquent for 2+ years", points: 3, source: "Tax roll" },
  vacant: { label: "Vacancy indicated", points: 3, source: "Field review" },
  absentee: { label: "Absentee owner", points: 2, source: "Owner mailing record" },
  equity: { label: "Estimated equity of 50%+", points: 2, source: "Valuation worksheet" },
  highEquity: { label: "Estimated equity of 70%+", points: 1, source: "Additional equity point" },
  tenure: { label: "Held for 10+ years", points: 1, source: "Deed history" },
  code: { label: "Code violation indicated", points: 2, source: "Case record" },
};

type Lead = { id: string; name: string; city: string; zip: string; kind: "SFR" | "Duplex"; price: number; rehab: number; facts: (keyof typeof facts)[] };
const leads: Lead[] = [
  { id: "IE-101", name: "Orange Grove bungalow", city: "Riverside", zip: "92503", kind: "SFR", price: 420000, rehab: 42000, facts: ["tax", "absentee", "equity", "highEquity", "tenure"] },
  { id: "IE-102", name: "Valley View duplex", city: "Colton", zip: "92324", kind: "Duplex", price: 390000, rehab: 30000, facts: ["vacant", "absentee", "equity", "tenure"] },
  { id: "IE-103", name: "Foothill cottage", city: "Rialto", zip: "92376", kind: "SFR", price: 355000, rehab: 65000, facts: ["code", "absentee", "equity", "tenure"] },
  { id: "IE-104", name: "Citrus Court house", city: "Moreno Valley", zip: "92553", kind: "SFR", price: 365000, rehab: 30000, facts: ["equity", "tenure"] },
];
const buyers = [
  { name: "Citrus House Co.", zips: ["92503", "92553"], kinds: ["SFR"], min: 300000, max: 450000, rehab: 50000 },
  { name: "Valley Duplex Group", zips: ["92324", "92376"], kinds: ["Duplex"], min: 310000, max: 500000, rehab: 40000 },
  { name: "Foothill Renovations", zips: ["92503", "92376"], kinds: ["SFR"], min: 320000, max: 410000, rehab: 80000 },
];
const stages = ["Research", "Shortlist", "Offer", "Contract", "Buyer review"];
const nextActions = ["Shortlist lead", "Simulate offer", "Simulate signed contract", "Review buyer fits"];
const nextHints = [
  "Shortlist a lead scoring 8 or higher to rehearse an offer.",
  "Compare the example price and repairs before moving to an offer.",
  "Assume both principals signed the fictional purchase agreement.",
  "Compare this contract with the three fictional buyer profiles.",
  "Review the matching criteria below to finish the exercise.",
];
const storeKey = "sangam:dev:friend-pilot:v1";
const score = (lead: Lead) => lead.facts.reduce((sum, key) => sum + facts[key].points, 0);
const usd = (value: number) => new Intl.NumberFormat("en-US", {style: "currency", currency: "USD", maximumFractionDigits: 0}).format(value);
const thousands = (value: number) => "$" + value / 1000 + "k";

type Progress = { selected: string; steps: Record<string, number>; share: number; fee: number };
const initial: Progress = { selected: leads[0].id, steps: {}, share: 10, fee: 15000 };
const shares = [5, 10, 15, 20];
const fees = [10000, 15000, 20000, 30000];

function restore(): Progress {
  const raw: unknown = JSON.parse(window.localStorage.getItem(storeKey) ?? "null");
  if (!raw || typeof raw !== "object") return initial;
  const saved = raw as Partial<Progress>;
  const steps: Record<string, number> = {};
  for (const lead of leads) {
    const step = saved.steps?.[lead.id];
    if (typeof step === "number" && Number.isInteger(step) && step >= 0 && step < stages.length && score(lead) >= 8) steps[lead.id] = step;
  }
  return {
    steps, selected: leads.find(lead => lead.id === saved.selected)?.id ?? initial.selected,
    share: shares.find(value => value === saved.share) ?? initial.share,
    fee: fees.find(value => value === saved.fee) ?? initial.fee,
  };
}

const tabs = ["Opportunity desk", "Data sources", "Partner worksheet"] as const;
type Tab = (typeof tabs)[number];
const filters = ["All", "Score 8+", "Shortlisted"] as const;
type Filter = (typeof filters)[number];

function buyerChecks(lead: Lead, buyer: typeof buyers[number]) {
  return [
    { label: "ZIP", ok: buyer.zips.includes(lead.zip), detail: buyer.zips.join(", ") },
    { label: "Type", ok: buyer.kinds.includes(lead.kind), detail: buyer.kinds.join(", ") },
    { label: "Price", ok: lead.price >= buyer.min && lead.price <= buyer.max, detail: thousands(buyer.min) + "–" + thousands(buyer.max) },
    { label: "Repairs", ok: lead.rehab <= buyer.rehab, detail: "Up to " + thousands(buyer.rehab) },
  ];
}

function downloadSummary(progress: Progress) {
  const lines = [
    "Sangam | Development test summary",
    "Fictional Inland Empire wholesaler exercise",
    "",
    "Practice pipeline",
  ];
  for (const lead of leads) {
    const step = progress.steps[lead.id] ?? 0;
    lines.push(lead.id + " · " + lead.name + " · " + score(lead) + " points · " + stages[step]);
    if (step === 4) {
      for (const buyer of buyers) {
        const misses = buyerChecks(lead, buyer).filter(check => !check.ok);
        lines.push("  " + buyer.name + " — " + (misses.length ? "Outside buy box (" + misses.map(check => check.label).join(", ") + ")" : "Full fit across all four criteria"));
      }
    } else {
      lines.push("  Buyer review pending in this exercise.");
    }
  }
  lines.push("", "Partner worksheet · illustration only",
    usd(progress.fee) + " example gross assignment fee × " + progress.share + "% = " + usd(progress.fee * progress.share / 100),
    "", "Private tester notes", "Use sample IDs when answering.",
    "1. Which lead would you work first and which fact would you verify?",
    "", "2. Did the buyer fit match your judgment? Which criterion would you change?",
    "", "3. Which step slowed you down or needs something from your current workflow?", "");
  const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "sangam-development-test-summary.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function PilotLab() {
  const [progress, setProgress] = useState<Progress>(initial);
  const [loaded, setLoaded] = useState(false);
  const [stored, setStored] = useState(true);
  const [tab, setTab] = useState<Tab>("Opportunity desk");
  const [filter, setFilter] = useState<Filter>("All");
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try { setProgress(restore()); } catch { /* Corrupt or unavailable storage starts a fresh exercise. */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(storeKey, JSON.stringify(progress)); setStored(true); }
    catch { setStored(false); }
  }, [loaded, progress]);

  const qualified = leads.filter(item => score(item) >= 8);
  const shortlisted = leads.filter(item => (progress.steps[item.id] ?? 0) >= 1);
  const contracted = shortlisted.filter(item => progress.steps[item.id] >= 3);
  const visible = filter === "Score 8+" ? qualified : filter === "Shortlisted" ? shortlisted : leads;
  const lead = visible.find(item => item.id === progress.selected) ?? visible[0];
  const step = lead ? (progress.steps[lead.id] ?? 0) : 0;
  const ranking = lead ? buyers.map(buyer => ({ buyer, checks: buyerChecks(lead, buyer) })).sort((a, b) =>
    b.checks.filter(c => c.ok).length - a.checks.filter(c => c.ok).length) : [];
  const update = (item: Partial<Progress>) => setProgress(prev => ({...prev, ...item}));
  function advance() {
    if (!lead || score(lead) < 8 || step >= stages.length - 1) return;
    setProgress(prev => ({...prev, selected: lead.id, steps: {...prev.steps, [lead.id]: Math.min(step + 1, stages.length - 1)}}));
  }
  function reset() {
    setProgress(initial); setFilter("All"); setTab("Opportunity desk"); setConfirmReset(false);
  }

  return <main className={s.lab}>
    <header className={s.top}>
      <div><div className={s.context}><strong className={s.brand}>Sangam</strong><span className={s.env}><FlaskConical size={13} />Development</span><span>Fictional data</span></div>
        <h1>Acquisition desk</h1><p>Review a lead and work a practice deal through buyer matching.</p></div>
      <div className={s.resetArea}>{confirmReset ? <><span>Clear this browser’s practice?</span><button type="button" onClick={reset}>Reset</button><button type="button" onClick={() => setConfirmReset(false)}>Cancel</button></> :
        <button type="button" onClick={() => setConfirmReset(true)}><RotateCcw size={14} />Reset practice</button>}</div>
    </header>

    <nav className={s.tabs} aria-label="Pilot sections">{tabs.map((name, i) => {
      const Icon = [Layers3, Database, Handshake][i];
      return <button type="button" key={name} aria-current={tab === name ? "page" : undefined} onClick={() => setTab(name)}><Icon size={16}/>{name}</button>;
    })}</nav>
    {tab === "Opportunity desk" && <>
      <section className={s.metrics} aria-label="Practice pipeline">{[
        [leads.length, "Sample leads", "Across the Inland Empire"],
        [qualified.length, "Scored 8+", "Ready for a closer look"],
        [shortlisted.length, "Shortlisted", "Includes later stages"],
        [contracted.length, "Simulated contracts", "Ready for buyer review"],
      ].map(([n,title,sub]) => <div key={title}><strong>{n}</strong><span>{title}</span><small>{sub}</small></div>)}</section>
      <div className={s.columns}>
        <section className={s.panel}><header className={s.panelHead}><div><span className={s.kicker}>Riverside + San Bernardino</span><h2>Lead queue</h2></div><Layers3 size={21}/></header>
          <div className={s.filters} aria-label="Filter lead queue">{filters.map(f => <button type="button" aria-pressed={f === filter} key={f} onClick={() => setFilter(f)}>{f}</button>)}</div>
          <div className={s.queue}>{visible.map(item => {
            const Icon = item.kind === "SFR" ? House : Building2;
            return <button type="button" key={item.id} className={s.queueRow} aria-pressed={lead?.id === item.id} onClick={() => update({ selected: item.id })}>
              <span className={s.addressIcon}><Icon size={18}/></span><span className={s.rowName}><strong>{item.name}</strong><small>{item.city} · {item.zip}</small></span>
              <span className={score(item) >= 8 ? s.qualified : s.lowScore}>{score(item)} pts</span><ChevronRight size={15}/></button>;
          })}{!visible.length && <div className={s.empty}><Bookmark size={21}/><strong>Your shortlist is empty</strong><p>Choose a lead scoring 8+ in the queue to add it here.</p><button type="button" onClick={() => setFilter("Score 8+")}>View qualified leads <ArrowRight size={14}/></button></div>}</div>
          <div className={s.queueFoot}><FileSearch size={15}/>Higher scores prioritize research.</div>
        </section>
        {lead && <section className={s.panel} aria-label="Selected lead">
          <header className={s.detailHead}><div><span className={s.kicker}>Sample {lead.id}</span><h2>{lead.name}</h2><p><MapPin size={13}/>{lead.city}, CA {lead.zip}</p></div><div className={s.scoreNum}><strong>{score(lead)}</strong><small>Lead score</small></div></header>
          <dl className={s.dealFacts}><div><dt>Property type</dt><dd>{lead.kind}</dd></div><div><dt>Example buyer price</dt><dd>{usd(lead.price)}</dd></div><div><dt>Repairs</dt><dd>{usd(lead.rehab)}</dd></div></dl>
          <details className={s.fold} key={lead.id} open><summary>Scoring evidence <span>{lead.facts.length} signals</span></summary>
            <ul>{lead.facts.map(key => <li key={key}><div><strong>{facts[key].label}</strong><small>{facts[key].source} · Sample</small></div><b>+{facts[key].points}</b></li>)}</ul></details>
          <div className={s.workflow}><div className={s.sectionLabel}><h3>Practice deal</h3><span aria-live="polite">{stages[step]}</span></div>
            <ol className={s.rail} aria-label="Practice deal progress">{stages.map((name,i) => <li key={name} data-active={i <= step} aria-current={i === step ? "step" : undefined}>{name}</li>)}</ol>
            <p>{score(lead) < 8 ? "This sample falls below the 8-point shortlist threshold. Review a higher-scoring lead to continue." : nextHints[step]}</p>
            {step < stages.length - 1 && <button type="button" className={s.cta} disabled={!loaded || score(lead) < 8} onClick={advance}>{step === 0 ? <Bookmark size={15}/> : <ArrowRight size={15}/>} {nextActions[step]}</button>}
          </div>
          {step === 4 && <div className={s.matches}><h3>Buyer fits</h3><p>All four criteria must match the sample contract.</p>{ranking.map(({buyer,checks}) =>
            <details key={buyer.name} className={s.buyer}><summary>{buyer.name}<span>{checks.every(item => item.ok) ? "Full fit" : checks.filter(item => item.ok).length + "/4 fit"}</span></summary>
              <ul>{checks.map(check => <li key={check.label}><span>{check.label} · {check.detail}</span><strong>{check.ok ? "Fits" : "Outside"}</strong></li>)}</ul></details>)}</div>}
        </section>}
      </div>
    </>}
    {tab === "Data sources" && <section className={s.panel}><header className={s.panelHead}><div><span className={s.kicker}>Production intake</span><h2>Where leads can come from</h2><p>Keep a source, record date and permitted-use reference with each import.</p></div><Database size={22}/></header>
      <div className={s.sourceGrid}>{[
        ["Partner submissions", "Start with an inbound seller inquiry your friend received directly. Record the date, intended use and permission to store it in their workspace."],
        ["County records", "Use county portals to check an individual parcel number and dated filing manually. Verify the source and permitted use before importing any details."],
        ["Authorized exports", "Check the account’s license for commercial use, storage and third-party sharing. PropWire requires separate rights to distribute its records or summaries to your tester."],
      ].map(([title,body]) => <article key={title}><h3>{title}</h3><p>{body}</p></article>)}</div>
      <div className={s.intake}><h3>Official references</h3><div className={s.referenceLinks}>
        <a href="https://rivcoview.rivcoacr.org/" target="_blank" rel="noopener noreferrer">Riverside parcel lookup</a>
        <a href="https://arc.sbcounty.gov/property-information/" target="_blank" rel="noopener noreferrer">San Bernardino assessor map</a>
        <a href="https://propwire.com/terms-of-use" target="_blank" rel="noopener noreferrer">PropWire terms</a>
        <a href="https://dre.ca.gov/files/pdf/reb/rebwinter_16.pdf#page=9" target="_blank" rel="noopener noreferrer">California DRE referral fee guidance</a>
      </div></div>
      <div className={s.intake}><h3>From evidence to a working list</h3><ol><li>Match the parcel and owner and retain the source reference.</li><li>Map evidence to scoring signals. Leave unknown facts blank.</li><li>Check permitted use, suppression, screening and the exact manual batch before outreach.</li></ol></div>
    </section>}
    {tab === "Partner worksheet" && <section className={s.panel}><header className={s.panelHead}><div><span className={s.kicker}>Practice economics</span><h2>Partner worksheet</h2><p>Explore a hypothetical percentage of a gross assignment fee.</p></div><SlidersHorizontal size={21}/></header>
      <div className={s.partner}><div><label>Example assignment fee<select value={progress.fee} onChange={e => update({fee: Number(e.target.value)})}>{fees.map(v => <option value={v} key={v}>{usd(v)}</option>)}</select></label>
        <label>Example share<select value={progress.share} onChange={e => update({share: Number(e.target.value)})}>{shares.map(v => <option value={v} key={v}>{v}%</option>)}</select></label></div>
        <div className={s.feeResult}><small>Illustrative share</small><strong>{usd(progress.fee * progress.share / 100)}</strong><p>{usd(progress.fee)} × {progress.share}%</p></div></div>
      <div className={s.intake}><h3>Tester attribution</h3><p>Wholesaler friend · This browser · {shortlisted.length} shortlisted · {contracted.length} simulated contracts</p><p>Use this free exercise for feedback. Have California counsel review actual roles and any proposed deal-linked compensation before agreeing to payment.</p>
        <button className={s.cta} type="button" disabled={!loaded} onClick={() => downloadSummary(progress)}><Download size={15}/>Download test summary</button>
        <p>The text file includes your fictional deals, buyer review, fee example and three feedback questions.</p></div>
    </section>}
    <footer className={s.footer}><CheckCheck size={15}/>{stored ? "Practice progress stays in this browser." : "Browser storage is unavailable. Progress lasts for this session."}</footer>
  </main>;
}
