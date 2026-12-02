"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, BookOpen, Calculator, Check, ChevronDown, Download, ExternalLink, ListFilter, MapPin, RotateCcw, SlidersHorizontal, NotebookText } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./lab-table";
import OfferCheck from "./offer-check";
import { calculateOfferCheck } from "../src/operations/offer-check";
import TrialScorecard, { clearTrialScorecard } from "./trial-scorecard";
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
const threshold = 8;
const stages = ["Research", "Shortlist", "Offer", "Contract", "Buyer review"];
const actions = ["Shortlist lead", "Simulate offer", "Simulate signed contract", "Review buyer fits"];
const instructions = [
  "Check the scoring evidence before adding this lead to your shortlist.",
  "Review the sample price and repair estimate before trying an offer.",
  "Record a practice contract to see which buyers could take the assignment.",
  "Compare this sample contract with the buyers’ stated buying criteria.",
  "See where each buyer fits the property and where the terms fall outside their range.",
];
const tabs = ["Opportunity desk", "Deal test", "Data sources", "Partner worksheet", "Product guide"] as const;
const routeIds = ["opportunity-desk", "deal-test", "data-sources", "partner-worksheet", "product-guide"] as const;
const navIcons = [ListFilter, Calculator, BookOpen, SlidersHorizontal, NotebookText];
const scenarioBuyers = buyers.map(buyer => ({
  id: buyer.name, name: buyer.name, zips: buyer.zips, propertyTypes: buyer.kinds,
  minPrice: buyer.min, maxPrice: buyer.max, rehabMax: buyer.rehab,
}));
const demoCosts = 5000;
const demoMargin = 15000;
const bungalowExampleOffer = [{ buyerId: buyers[0].name, amount: 415000, occurredAt: "2026-10-20T18:00:00Z" }];
const scenarioLink = (lead: Lead) => "#deal-test/" + lead.id.toLowerCase();
const scenarioTerms = (lead: Lead) => ({
  sellerPrice: lead.price - demoCosts - demoMargin, operatorCosts: demoCosts,
  targetMargin: demoMargin, repairs: lead.rehab,
});
const revisedBungalowRepairs = 55000;
const bungalowCases = [leads[0].rehab, revisedBungalowRepairs].map(repairs => ({
  repairs,
  fits: calculateOfferCheck({zip: leads[0].zip, propertyType: leads[0].kind}, scenarioBuyers, {...scenarioTerms(leads[0]), repairs}).fitCount,
}));
const filters = ["All", "Score 8+", "Shortlisted"] as const;
type Tab = (typeof tabs)[number];
type Filter = (typeof filters)[number];
const score = (lead: Lead) => lead.facts.reduce((total, fact) => total + facts[fact].points, 0);
const plotMax = Math.max(10, ...leads.map(score));
const cash = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd = (n: number) => cash.format(n);
const k = (n: number) => "$" + n / 1000 + "k";
const shares = [5, 10, 15, 20];
const fees = [10000, 15000, 20000, 30000];
type Progress = { selected: string; steps: Record<string, number>; share: number; fee: number };
const initial: Progress = { selected: leads[0].id, steps: {}, share: 10, fee: 15000 };
const storeKey = "sangam:dev:friend-pilot:v1";
function restore(): Progress {
  const raw: unknown = JSON.parse(window.localStorage.getItem(storeKey) ?? "null");
  if (!raw || typeof raw !== "object") return initial;
  const saved = raw as Partial<Progress>;
  const steps: Record<string, number> = {};
  for (const lead of leads) {
    const step = saved.steps?.[lead.id];
    if (typeof step === "number" && Number.isInteger(step) && step >= 0 && step < stages.length && score(lead) >= threshold) steps[lead.id] = step;
  }
  return { steps, selected: leads.find(l => l.id === saved.selected)?.id ?? initial.selected,
    share: shares.find(v => v === saved.share) ?? initial.share, fee: fees.find(v => v === saved.fee) ?? initial.fee };
}
function checks(lead: Lead, buyer: typeof buyers[number]) {
  return [
    {label: "ZIP", ok: buyer.zips.includes(lead.zip), spec: buyer.zips.join(", ")},
    {label: "Property type", ok: buyer.kinds.includes(lead.kind), spec: buyer.kinds.join(", ")},
    {label: "Price", ok: lead.price >= buyer.min && lead.price <= buyer.max, spec: k(buyer.min) + " to " + k(buyer.max)},
    {label: "Repairs", ok: lead.rehab <= buyer.rehab, spec: "Up to " + k(buyer.rehab)},
  ];
}
function downloadSummary(progress: Progress) {
  const lines = ["Sangam | Development test summary", "Fictional Inland Empire wholesaler exercise", "", "Practice pipeline"];
  for (const lead of leads) {
    const step = progress.steps[lead.id] ?? 0;
    lines.push(lead.id + " · " + lead.name + " · " + score(lead) + " points · " + stages[step]);
    if (step === 4) {
      for (const buyer of buyers) {
        const misses = checks(lead, buyer).filter(c => !c.ok);
        lines.push("  " + buyer.name + ": " + (misses.length ? "Outside buy box (" + misses.map(c => c.label).join(", ") + ")" : "Full fit across all four criteria"));
      }
    } else lines.push("  Buyer review pending in this exercise.");
  }
  lines.push("", "Partner worksheet · illustration only", usd(progress.fee) + " example gross assignment fee × " + progress.share + "% = " + usd(progress.fee * progress.share / 100),
    "", "Private tester notes", "Use sample IDs when answering.", "1. Which lead would you work first and which fact would you verify?",
    "", "2. Did the buyer fit match your judgment? Which criterion would you change?", "", "3. Which step slowed you down or needs something from your current workflow?",
    "", "4. What would this replace in your work? What would a month of access be worth to you?", "");
  const url = URL.createObjectURL(new Blob([lines.join("\n")], {type:"text/plain;charset=utf-8"}));
  const a = document.createElement("a");
  a.href = url; a.download = "sangam-development-test-summary.txt"; document.body.appendChild(a); a.click(); a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function ScoreBar({ value }: { value: number }) {
  const x = (threshold / plotMax) * 100;
  return <svg className={s.bar} aria-hidden="true" viewBox="0 0 100 11" preserveAspectRatio="none">
    <rect y="3" width="100" height="5" rx="1" className={s.track}/>
    <rect y="3" width={value / plotMax * 100} height="5" rx="1" className={value >= threshold ? s.barHigh : s.barLow}/>
    <line x1={x} x2={x} y2="11" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke"/>
  </svg>;
}
function BuyerMatrix({ lead }: { lead: Lead }) {
  const ranked = buyers.map(buyer => {
    const criteria = checks(lead, buyer);
    return { buyer, criteria, count: criteria.filter(c => c.ok).length };
  }).sort((a,b) => b.count - a.count);
  return <section className={s.matrix} aria-label="Buyer comparison">
    <h3>Buyer fits</h3><p>Compare the property against each buyer’s ZIP, property type, budget and repair ceiling. A full fit satisfies all four criteria.</p>
    {ranked.map(({buyer, criteria, count}) => <details className={s.match} key={buyer.name} open={count === criteria.length}>
      <summary><strong>{buyer.name}</strong><span>{count === criteria.length ? "Full fit" : count + "/4 fit"}</span><ChevronDown size={16} aria-hidden="true"/></summary>
      <Table className={s.table}><caption className={s.sr}>Buying criteria for {buyer.name}</caption>
        <TableHeader><TableRow><TableHead scope="col">Criterion</TableHead><TableHead scope="col">Buyer accepts</TableHead><TableHead scope="col">Result</TableHead></TableRow></TableHeader>
        <TableBody>{criteria.map(c => <TableRow key={c.label}><TableCell>{c.label}</TableCell><TableCell>{c.spec}</TableCell><TableCell><span className={c.ok ? s.fit : s.outside}>{c.ok ? "Fits" : "Outside"}</span></TableCell></TableRow>)}</TableBody>
      </Table>
    </details>)}
  </section>;
}
function GuideLink({ href, children }: { href: string; children: string }) {
  return <a className={s.refLink} href={href} target="_blank" rel="noopener noreferrer">{children}<ExternalLink size={14} aria-hidden="true"/></a>;
}
function SourceGuide() {
  return <section className={s.sourcePage}>
    <header className={s.sectionIntro}><div><p className={s.label}>Intake guide</p><h2>Where your leads come from</h2></div><p>Bring inquiries you have permission to use. Keep a dated reference for each record so another person can check the facts behind its score.</p></header>
    <div className={s.sourceRows}>
      <article><h3>Seller inquiries</h3><p>Start with owners who contacted your business. Record the property address, date, intended recipient and how each seller wants you to reply.</p><strong>Keep the original inquiry</strong></article>
      <article><h3>Parcel records</h3><p>Use the county assessor to check the parcel number and property description. A parcel match alone gives you no evidence about the owner’s willingness to sell.</p><div><GuideLink href="https://www.rivcoacr.org/AssessorMaps">Riverside parcel lookup</GuideLink><GuideLink href="https://arc.sbcounty.gov/property-information/">San Bernardino assessor</GuideLink></div></article>
      <article><h3>Licensed exports</h3><p>Check the account’s terms for storage and use in another business’s workspace. PropWire restricts distributing records and summaries to third parties.</p><GuideLink href="https://propwire.com/terms-of-use">PropWire terms</GuideLink></article>
    </div><aside className={s.note}><strong>Before contacting an owner</strong><p>In production, confirm the source, suppression and screening results and the reviewed batch. An operator sends mail or places the call manually.</p></aside>
  </section>;
}

export default function PilotLab({ heroSrc }: { heroSrc?: string } = {}) {
  const [progress, setProgress] = useState<Progress>(initial);
  const [loaded, setLoaded] = useState(false);
  const [storageMessage, setStorageMessage] = useState("");
  const [route, setRoute] = useState(() => typeof window === "undefined" ? "" : window.location.hash.slice(1));
  const [pageId, scenarioId] = route.split("/");
  const routeIndex = routeIds.findIndex(id => id === pageId);
  const tab: Tab = tabs[routeIndex < 0 ? 0 : routeIndex];
  const scenarioLead = leads.find(item => item.id.toLowerCase() === scenarioId) ?? leads[0];
  const [filter, setFilter] = useState<Filter>("All");
  const [confirmReset, setConfirmReset] = useState(false);
  const caseRef = useRef<HTMLElement>(null);
  const navigationOccurred = useRef(false);
  useEffect(() => {
    try { setProgress(restore()); } catch { setStorageMessage("Your saved practice could not be opened. You can start again with these samples."); }
    setLoaded(true);
  }, []);
  useEffect(() => {
    const followLocation = () => {
      navigationOccurred.current = true;
      setRoute(window.location.hash.slice(1));
      setConfirmReset(false);
    };
    window.addEventListener("hashchange", followLocation);
    return () => window.removeEventListener("hashchange", followLocation);
  }, []);
  useEffect(() => {
    if (!route || !loaded) return;
    if (route === "case-ie-101") {
      setFilter("All");
      setProgress(p => p.selected === leads[0].id ? p : {...p, selected: leads[0].id});
    }
    const frame = requestAnimationFrame(() => {
      const target = route === "case-ie-101" ? caseRef.current : document.getElementById(pageId);
      if (pageId === "deal-test" && document.activeElement?.id === "scenario-property") return;
      if (navigationOccurred.current || !routeIds.some(id => id === pageId)) target?.focus({preventScroll: true});
      if (routeIds.some(id => id === pageId)) window.scrollTo({top: 0});
      else target?.scrollIntoView({block: "start"});
    });
    return () => cancelAnimationFrame(frame);
  }, [route, pageId, loaded]);
  useEffect(() => {
    if (!loaded) return;
    try { window.localStorage.setItem(storeKey, JSON.stringify(progress)); }
    catch { setStorageMessage("This browser cannot save practice. Download the test summary before you leave."); }
  }, [loaded, progress]);
  const qualified = leads.filter(l => score(l) >= threshold);
  const shortlisted = leads.filter(l => (progress.steps[l.id] ?? 0) >= 1);
  const contracted = shortlisted.filter(l => progress.steps[l.id] >= 3);
  const visible = filter === "Score 8+" ? qualified : filter === "Shortlisted" ? shortlisted : leads;
  const lead = visible.find(l => l.id === progress.selected) ?? visible[0];
  const step = lead ? progress.steps[lead.id] ?? 0 : 0;
  function releaseBungalowLink(id: string) {
    if (id === leads[0].id || window.location.hash !== "#case-ie-101") return;
    // The shared link opens the bungalow. A different selection now belongs to the local desk.
    const deskUrl = new URL(window.location.href);
    deskUrl.hash = "";
    window.history.replaceState(window.history.state, "", deskUrl.href);
    setRoute("");
  }
  function advance() {
    if (!lead || score(lead) < threshold || step >= stages.length - 1) return;
    releaseBungalowLink(lead.id);
    setProgress(p => ({...p, selected: lead.id, steps: {...p.steps, [lead.id]: step + 1}}));
  }
  function reset() {
    clearTrialScorecard();
    setProgress(initial); setFilter("All"); setConfirmReset(false);
    window.location.replace("#opportunity-desk");
  }
  function pickLead(id: string) {
    releaseBungalowLink(id);
    setProgress(p => ({...p, selected: id}));
    if (window.matchMedia("(max-width: 700px)").matches) {
      requestAnimationFrame(() => {
        caseRef.current?.focus({preventScroll: true});
        caseRef.current?.scrollIntoView({block: "start"});
      });
    }
  }
  const portion = progress.fee * progress.share / 100;
  return <div className={s.lab}>
    <a className={s.skip} href="#content" onClick={e => {e.preventDefault(); document.getElementById("content")?.focus();}}>Skip to workspace</a>
    <header className={s.masthead}><div className={s.shell}>
      <div className={s.signature}><span className={s.wordmark}>Sangam<span>.</span></span><span className={s.product}>Acquisition workspace</span></div>
      <div className={s.environment}><span>DEV</span><span>Fictional data</span></div>
    </div></header>
    <div className={s.navWrap}><div className={s.shell}>
      <nav className={s.nav} aria-label="Workspace views">{tabs.map((name,i) => {
        const Icon = navIcons[i];
        return <a key={name} href={"#" + routeIds[i]} aria-current={tab === name ? "page" : undefined}><Icon size={17} aria-hidden="true"/>{name}</a>;
      })}</nav>
      <div className={s.reset}>{confirmReset ? <><span>Clear practice?</span><button type="button" onClick={reset}>Reset</button><button type="button" onClick={() => setConfirmReset(false)}>Cancel</button></> : <button type="button" onClick={() => setConfirmReset(true)}><RotateCcw size={14} aria-hidden="true"/>Reset practice</button>}</div>
    </div></div>
    <main id="content" tabIndex={-1} className={s.shell}>
      {(!loaded || storageMessage) && <p role="status" className={s.notice}>{!loaded ? "Opening your practice workspace…" : storageMessage}</p>}
      {tab === "Opportunity desk" && <>
        <section className={s.hero} aria-label="Inland Empire field guide">
          <div className={s.heroCopy}><p className={s.location}><MapPin size={15} aria-hidden="true"/>Riverside &amp; San Bernardino, California</p>
            <h1 id="opportunity-desk" tabIndex={-1}>The acquisition <em>desk.</em></h1>
            <p className={s.lede}>Choose which seller lead to research, see what supports its score, and find a buyer whose criteria fit the contract.</p>
            <a className={s.start} href="#lead-queue">Review the sample leads <ArrowDown size={15} aria-hidden="true"/></a>
          </div>
          {heroSrc ? <figure className={s.heroFigure}><img src={heroSrc} alt="Illustrated Inland Empire residential landscape" width="960" height="640" fetchPriority="high"/><figcaption>Inland Empire · Illustration</figcaption></figure> :
          <figure className={s.fallback}><figcaption>Scores in this practice file</figcaption>{leads.map(l => <div key={l.id}><span>{l.city}</span><ScoreBar value={score(l)}/><b>{score(l)}</b></div>)}</figure>}
        </section>
        <section className={s.ledger} aria-label="Practice pipeline">{[
          [leads.length,"Sample leads"], [qualified.length,"Scoring 8+"], [shortlisted.length,"Shortlisted"], [contracted.length,"Simulated contracts"],
        ].map(([n,label]) => <div key={label}><strong>{n}</strong><span>{label}</span></div>)}</section>
        <div className={s.columns}>
          <section className={s.queue} id="lead-queue" tabIndex={-1}>
            <div className={s.sectionHead}><span className={s.label}>Research queue</span><h2>Lead comparison</h2><p>Select a property to see which facts earned its points.</p></div>
            <div className={'join '+s.filters} aria-label="Filter lead queue">{filters.map(f => <button type="button" className="join-item" aria-pressed={f === filter} key={f} onClick={() => setFilter(f)}>{f}</button>)}</div>
            <div className={s.chartHead}><span>Property / location</span><span>Score, pts</span></div>
            <div className={s.rows}>{visible.map(l => <button type="button" key={l.id} aria-pressed={l.id === lead?.id} className={s.row} onClick={() => pickLead(l.id)}>
              <span className={s.rowHeading}><span>{l.name}</span><strong>{score(l)}</strong></span>
              <span className={s.rowGeo}>{l.city} · {l.zip}</span><ScoreBar value={score(l)}/>
            </button>)}</div>
            {visible.length ? <div className={s.chartFoot}><span className={s.ruleSample} aria-hidden="true"/><span>Review at {threshold} points. Chart scale: 0 to {plotMax} for these four examples. Real scores can be higher.</span></div> :
              <div className={s.empty}><h3>Your shortlist is empty</h3><p>Choose a lead scoring at least eight points to add it here.</p><button type="button" className={s.subtleAction} onClick={() => setFilter("Score 8+")}>View qualified leads</button></div>}
          </section>
          {lead && <section className={s.case} aria-label="Selected lead" ref={caseRef} tabIndex={-1}>
            <header className={s.caseHead}><div><span className={s.label}>Property file · {lead.id}</span><h2>{lead.name}</h2><p>{lead.city}, CA {lead.zip}</p></div>
              <div className={s.scoreStamp}><b>{score(lead)}</b><span>points</span></div></header>
            <dl className={s.caseFacts}><div><dt>Property type</dt><dd>{lead.kind === "SFR" ? "Single-family" : "Duplex"}</dd></div><div><dt>Sample buyer price</dt><dd>{usd(lead.price)}</dd></div><div><dt>Estimated repairs</dt><dd>{usd(lead.rehab)}</dd></div></dl>
            <details key={lead.id} open className={s.evidence}><summary><span>Scoring evidence</span><small>{lead.facts.length} signals</small><ChevronDown size={16} aria-hidden="true"/></summary>
              <ul>{lead.facts.map(key => <li key={key}><span>{facts[key].label}<small>{facts[key].source} · Sample</small></span><b>+{facts[key].points}</b></li>)}</ul>
              <p>The score sets a research priority. You still need to speak with the owner to learn whether they want to sell.</p></details>
            <div className={s.workflow}><h3>Practice deal</h3>
              <ol className={'steps '+s.steps} aria-label="Practice deal progress">{stages.map((name,i) => <li key={name} className={i <= step ? "step step-primary" : "step"} data-complete={i <= step} aria-current={i === step ? "step" : undefined}>{name}</li>)}</ol>
              <p aria-live="polite">{score(lead) < threshold ? "This sample falls below the 8-point threshold. Select a higher-scoring property to practice an offer." : instructions[step]}</p>
              {step < 4 && <button type="button" className={'btn '+s.primary} disabled={!loaded || score(lead) < threshold} onClick={advance}>{actions[step]}</button>}
              <a className={s.caseScenario} href={scenarioLink(lead)}>Test this property's numbers</a>
            </div>
            {step === 4 && <BuyerMatrix lead={lead}/>}
            <a className={s.returnLink} href="#lead-queue">Back to lead comparison</a>
          </section>}
        </div>
      </>}
      {tab === "Deal test" && <>
        <header className={s.scenarioHeader}>
          <div><p className={s.label}>Contract economics · Fictional exercise</p>
            <h1 id="deal-test" tabIndex={-1} className={s.pageTitle}>Deal test</h1>
            <p>Change a number and see which buyers still fit. Download your brief to keep a copy of the assumptions.</p></div>
          <div><label htmlFor="scenario-property">Practice property</label>
            <select id="scenario-property" value={scenarioLead.id} onChange={event => {
              const next = leads.find(item => item.id === event.target.value);
              if (next) window.location.hash = scenarioLink(next);
            }}>{leads.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select>
            <p>{scenarioLead.city} · {scenarioLead.zip} · {scenarioLead.kind === "SFR" ? "Single-family" : "Duplex"}</p></div>
        </header>
        <OfferCheck key={scenarioLead.id} property={{label: scenarioLead.name, zip: scenarioLead.zip, propertyType: scenarioLead.kind}}
          buyers={scenarioBuyers} contextLabel="Fictional DEV scenario"
          referenceOffers={scenarioLead.id === leads[0].id ? bungalowExampleOffer : undefined}
          repairExample={scenarioLead.id === leads[0].id ? {amount: revisedBungalowRepairs, label: "Try $55,000 in repairs"} : undefined}
          initial={scenarioTerms(scenarioLead)}/>
      </>}
      {tab === "Data sources" && <><h1 id="data-sources" tabIndex={-1} className={s.pageTitle}>Data sources</h1><SourceGuide/></>}
      {tab === "Product guide" && <>
        <section className={s.guideCover}><div><p className={s.label}>Product guide · For independent wholesalers</p>
          <h1 id="product-guide" tabIndex={-1} className={s.pageTitle}>Which buyer still fits?</h1>
          <p>Bring the seller file and the buy boxes your cash buyers gave you. Sangam puts your contract price, costs and target margin beside each buyer’s limits so you can see which call is worth making.</p>
          <a className={'btn '+s.primary+' '+s.guideAction} href={scenarioLink(leads[0])}>Try the bungalow deal test</a></div>
          {heroSrc && <figure className={s.heroFigure}><img src={heroSrc} alt="A California bungalow and citrus trees in the foothills" width="960" height="640" fetchPriority="high"/><figcaption>Inland Empire · Illustration</figcaption></figure>}
        </section>
        <div className={s.guideBody}><div>
          <article><h3>Choose the seller file worth opening</h3><p>Bring inquiries or records you have permission to use. Open the evidence behind a score and decide what to verify with the owner. You make the call and negotiate the purchase.</p></article>
          <article><h3>See exactly where a buyer drops out</h3><p>A buyer can accept the ZIP and price yet pass on the repairs. Test a different estimate, see the failed condition and decide whether to revisit the numbers or speak with a different buyer.</p></article>
          <article><h3>Know what a buyer’s offer leaves you</h3><p>Compare a recorded offer with your target. A $415,000 offer on the sample bungalow leaves $10,000 after the $400,000 purchase and $5,000 in modeled costs. Download the assumptions and shortfall for your partner before you decide how to respond.</p></article>
        </div><aside className={s.guideExample}><p className={s.label}>Inside the demo · Riverside</p><h3>The repair estimate just changed.</h3>
          <dl className={s.caseComparison} aria-label="Buyers fitting the bungalow at a $420,000 buyer price">
            {bungalowCases.map(({repairs, fits}) => <div key={repairs}><dt>{usd(repairs)} repairs</dt>
              <dd><span className={s.fitMarks} aria-hidden="true">{scenarioBuyers.map((buyer, i) => <i key={buyer.id} data-fit={i < fits}/>)}</span>
                {fits} of {scenarioBuyers.length} fit</dd></div>)}
          </dl>
          <p>At the revised estimate, Citrus is $5,000 over its repair limit. Foothill can take the work, but its price ceiling is $10,000 below the $420,000 you need.</p>
          <a className={'btn '+s.primary} href="#case-ie-101">Open bungalow file</a>
          <p className={s.guideFine}>This DEV walkthrough uses fictional properties and buyers. Mail, calls and buyer delivery in the operating workspace are manual.</p>
        </aside></div>
      </>}
      {tab === "Partner worksheet" && <>
        <h1 id="partner-worksheet" tabIndex={-1} className={s.pageTitle}>Partner worksheet</h1>
        <TrialScorecard/>
        <section className={s.feeGrid}><div className={s.feeInputs}><p className={s.label}>Assignment economics</p><h2>Model a fee split</h2><p>Choose a gross assignment fee and a hypothetical share. Both figures are examples you can change.</p>
          <label>Example assignment fee<select value={progress.fee} onChange={e => setProgress(p => ({...p,fee:Number(e.target.value)}))}>{fees.map(v => <option value={v} key={v}>{usd(v)}</option>)}</select></label>
          <label>Example share<select value={progress.share} onChange={e => setProgress(p => ({...p,share:Number(e.target.value)}))}>{shares.map(v => <option value={v} key={v}>{v}%</option>)}</select></label>
        </div><figure className={s.feeFigure} aria-label="Illustrative gross fee split"><figcaption>Illustrative partner share</figcaption><strong aria-live="polite">{usd(portion)}</strong><p>{usd(progress.fee)} gross fee × {progress.share}%</p>
          <svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="12" fill="#708b7b"/><rect width={progress.share} height="12" fill="#fff0cd"/></svg>
          <dl><div><dt>Partner portion</dt><dd>{progress.share}%</dd></div><div><dt>Remaining gross fee</dt><dd>{usd(progress.fee-portion)} · {100-progress.share}%</dd></div></dl>
          <p className={s.feeNote}>Figures exclude expenses and taxes. A practice result creates no payment obligation.</p></figure></section>
        <section className={s.summary}><div><p className={s.label}>Feedback handoff</p><h2>Take your practice notes</h2><p>Download the stage of each sample lead, any buyer comparisons you opened, your fee example and four questions about your experience.</p></div><button type="button" className={'btn '+s.primary} disabled={!loaded} onClick={() => downloadSummary(progress)}><Download size={16} aria-hidden="true"/>Download test summary</button></section>
        <aside className={s.note}><strong>Planning an actual fee</strong><p>Have California real estate counsel review who holds the contract, who solicits or negotiates and what earns the payment before agreeing to a deal-linked split.</p><GuideLink href="https://dre.ca.gov/files/pdf/reb/rebwinter_16.pdf#page=9">California DRE referral fee guidance</GuideLink></aside>
      </>}
    </main>
    <footer className={s.footer}><div className={s.shell}><span>Sangam · Partner demo</span><span><Check size={14} aria-hidden="true"/>{storageMessage ? "Practice session open in this browser." : "Practice progress stays in this browser."}</span></div></footer>
  </div>;
}
