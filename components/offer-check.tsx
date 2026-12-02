"use client";

import { useId, useState } from "react";
import {
  calculateOfferCheck, describeTargetDifference, formatOfferMoney, maxOfferInput, offerDecisionBrief, offerFields,
  type OfferBuyer, type OfferProperty, type OfferTerms, type ReferenceOffer,
} from "../src/operations/offer-check";
import styles from "./offer-check.module.css";

type Props = {
  property: OfferProperty;
  buyers: readonly OfferBuyer[];
  initial: OfferTerms;
  contextLabel?: string;
  repairExample?: { amount: number; label: string };
  referenceOffers?: readonly ReferenceOffer[];
};
type InputValues = Record<keyof OfferTerms, string>;
const fields = Object.keys(offerFields) as (keyof OfferTerms)[];
const statusLabel = { fits: "Fits", unknown: "Needs verification", outside: "Outside criteria" };

function parseInput(value: string) {
  const trimmed = value.trim();
  if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(trimmed)) return null;
  const amount = Number(trimmed.replaceAll(",", ""));
  return amount <= maxOfferInput ? amount : null;
}

function initialValues(terms: OfferTerms): InputValues {
  return {
    sellerPrice: terms.sellerPrice?.toString() ?? "",
    operatorCosts: terms.operatorCosts?.toString() ?? "",
    targetMargin: terms.targetMargin?.toString() ?? "",
    repairs: terms.repairs?.toString() ?? "",
  };
}

/** Mount with the workspace + property ID as key so each case starts with its own evidence. */
export default function OfferCheck({ property, buyers, initial, contextLabel = "Private workspace scenario", repairExample, referenceOffers = [] }: Props) {
  const [values, setValues] = useState(() => initialValues(initial));
  const area = useId();
  const terms = {
    sellerPrice: parseInput(values.sellerPrice),
    operatorCosts: parseInput(values.operatorCosts),
    targetMargin: parseInput(values.targetMargin),
    repairs: parseInput(values.repairs),
  };
  const result = calculateOfferCheck(property, buyers, terms, referenceOffers);
  function downloadBrief() {
    const text = offerDecisionBrief(property, terms, buyers, contextLabel, referenceOffers);
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "sangam-buyer-price-check.txt";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <section className={styles.check} aria-labelledby={area + "-title"}>
    <header className={styles.header}>
      <h2 id={area + "-title"}>Buyer price check</h2>
      <p>Test a seller price against your buyers’ budgets. Change the repair estimate to see who still fits.</p>
    </header>
    <div className={styles.inputs}>
      {fields.map(key => {
        const invalid = values[key].trim() !== "" && terms[key] === null;
        const errorId = area + "-error-" + key;
        return <div key={key}>
          <label htmlFor={area + key}>{offerFields[key]}</label>
          <div className={styles.moneyInput}><span aria-hidden="true">$</span>
            <input id={area + key} inputMode="decimal" autoComplete="off" placeholder="Unknown"
              value={values[key]} aria-invalid={invalid} aria-describedby={invalid ? errorId : undefined}
              onChange={event => setValues({ ...values, [key]: event.target.value })}/>
          </div>
          {invalid && <p id={errorId} className={styles.error}>Enter $0 to $100 million, with up to two decimal places.</p>}
        </div>;
      })}
    </div>
    {repairExample && <button className={styles.tryExample} type="button"
      onClick={() => setValues(current => ({ ...current, repairs: String(repairExample.amount) }))}>{repairExample.label}</button>}
    <div className={styles.readout} aria-live="polite" aria-atomic="true">
      <div><span>Target buyer price</span><strong>{formatOfferMoney(result.targetBuyerPrice)}</strong></div>
      <div><span>Buyers within criteria</span><strong>{result.fitCount} <small>of {buyers.length}</small></strong></div>
    </div>
    <p className={styles.formula}>The target adds seller price, operator costs and your desired net assignment margin before tax. Repairs use the buyer’s separate repair budget.</p>
    <div className={styles.results}>
      {result.results.map(buyer => {
        const firstIssue = buyer.criteria.find(item => item.status === buyer.status);
        const preview = buyer.status === "fits" ? buyer.criteria[2] : firstIssue;
        return <details key={buyer.id} className={styles.buyer}>
          <summary><span className={styles.summaryRow}><b>{buyer.name}</b><span className={styles.status} data-status={buyer.status}>{statusLabel[buyer.status]}</span></span>
            {preview && <span className={styles.preview}>{preview.label} · {preview.detail}</span>}
            {buyer.profileUpdatedAt && <span className={styles.preview}>Buyer profile updated <time dateTime={buyer.profileUpdatedAt}>{buyer.profileUpdatedAt.slice(0, 10)} UTC</time></span>}
          </summary>
          <dl>{buyer.criteria.map(criterion => <div key={criterion.label}><dt>{criterion.label}</dt><dd>{criterion.detail}</dd></div>)}</dl>
        </details>;
      })}
    </div>
    {result.recordedOffers.length > 0 && <section className={styles.offers} aria-labelledby={area + "-offers"}>
      <h3 id={area + "-offers"}>Offer compared with your target</h3>
      <p>{contextLabel}. These dated replies reflect the terms recorded at the time. Confirm any revised terms with the buyer.</p>
      {result.recordedOffers.map((offer, index) => <div className={styles.offerLine} key={offer.buyerId + offer.occurredAt + index}>
        <b>{offer.buyerName}</b>
        <time dateTime={offer.occurredAt}>{offer.occurredAt.slice(0, 10)} UTC</time>
        <dl>
          <div><dt>Offer</dt><dd>{formatOfferMoney(offer.amount)}</dd></div>
          <div><dt>Compared with target</dt><dd>{describeTargetDifference(offer.targetDifference)}</dd></div>
          <div><dt>Modeled net before tax</dt><dd>{formatOfferMoney(offer.modeledNet)}</dd></div>
        </dl>
      </div>)}
      <p>Modeled net deducts the seller price and operator costs from that offer.</p>
    </section>}
    <div className={styles.conclusion}>
      <dl><dt>Conditional seller ceiling</dt><dd>{formatOfferMoney(result.ceiling)}</dd></dl>
      <p>{result.ceiling === null
        ? "A ceiling needs a matching ZIP, property type and repair budget, a complete price band, and room for costs and margin."
        : "Based on the buyer maximum recorded for " + result.ceilingBuyers.join(", ") + ", less your costs and target margin. Confirm the buyer’s terms before making an offer."}</p>
      <p><b>Next step</b> {result.nextStep}</p>
      <button type="button" onClick={downloadBrief}>Download decision brief</button>
    </div>
  </section>;
}
