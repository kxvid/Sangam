/** Input for a private pricing exercise. Contact details are outside this interface. */
export type OfferProperty = { zip: string | null; propertyType: string | null; label?: string };
export type OfferBuyer = {
  id: string;
  name: string;
  observedAt?: string;
  zips: readonly string[] | null;
  propertyTypes: readonly string[] | null;
  minPrice: number | null;
  maxPrice: number | null;
  rehabMax: number | null;
};
export type OfferTerms = {
  sellerPrice: number | null;
  operatorCosts: number | null;
  targetMargin: number | null;
  repairs: number | null;
};
export type ReferenceOffer = { buyerId: string; amount: number; occurredAt: string };
type OfferComparison = {
  buyerId: string; buyerName: string; amount: number; occurredAt: string;
  targetDifference: number | null; modeledNet: number | null;
};
export const offerFields = {
  sellerPrice: 'Seller contract price',
  operatorCosts: 'Operator costs',
  targetMargin: 'Target net assignment margin',
  repairs: 'Estimated repairs',
} satisfies Record<keyof OfferTerms, string>;

type Verdict = 'fits' | 'outside' | 'unknown';
type Criterion = { label: string; status: Verdict; detail: string };
export type BuyerCheck = {
  id: string;
  name: string;
  profileUpdatedAt: string | null;
  status: Verdict;
  criteria: Criterion[];
  sellerCeiling: number | null;
};

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2,
});
export const formatOfferMoney = (value: number | null) => value === null ? 'Unknown' : dollars.format(value);
export const maxOfferInput = 100_000_000;
function asCents(value: number | null): number | null {
  if (value === null || !Number.isFinite(value) || value < 0 || value > maxOfferInput) return null;
  const rounded = Math.round(value * 100);
  return Math.abs(value - rounded / 100) <= Number.EPSILON * Math.max(1, value) ? rounded : null;
}
function textCriterion(label: string, selected: string | null, allowed: readonly string[] | null): Criterion {
  const terms = (allowed ?? []).map(value => value.trim()).filter(Boolean);
  const target = selected?.trim();
  if (!target) return { label, status: 'unknown', detail: 'Missing from the property file.' };
  if (!terms.length) return { label, status: 'unknown', detail: 'Missing from the buyer profile.' };
  const fits = terms.some(value => value.toUpperCase() === target.toUpperCase());
  return { label, status: fits ? 'fits' : 'outside', detail: fits ? target + ' fits.' : target + ' is outside ' + terms.join(', ') + '.' };
}

function checkPrice(price: number | null, minimum: number | null, maximum: number | null): Criterion {
  const label = 'Buyer purchase price';
  if (minimum !== null && maximum !== null && minimum > maximum) {
    return { label, status: 'unknown', detail: 'The recorded minimum exceeds the maximum. Verify the price band.' };
  }
  if (price === null) return { label, status: 'unknown', detail: 'Complete the seller price, operator costs and target margin.' };
  if (maximum !== null && price > maximum) {
    return { label, status: 'outside', detail: dollars.format((price - maximum) / 100) + ' over the ' + dollars.format(maximum / 100) + ' maximum.' };
  }
  if (minimum !== null && price < minimum) {
    return { label, status: 'outside', detail: dollars.format((minimum - price) / 100) + ' below the ' + dollars.format(minimum / 100) + ' minimum.' };
  }
  if (minimum === null || maximum === null) {
    return { label, status: 'unknown', detail: 'Confirm both ends of the buyer’s price band.' };
  }
  return { label, status: 'fits', detail: dollars.format(price / 100) + ' fits ' + dollars.format(minimum / 100) + ' to ' + dollars.format(maximum / 100) + '.' };
}

function checkRepairs(estimate: number | null, maximum: number | null): Criterion {
  const label = 'Repairs';
  if (estimate === null) return { label, status: 'unknown', detail: 'Enter the property repair estimate.' };
  if (maximum === null) return { label, status: 'unknown', detail: 'Confirm the buyer’s repair ceiling.' };
  if (estimate > maximum) {
    return { label, status: 'outside', detail: dollars.format((estimate - maximum) / 100) + ' over the ' + dollars.format(maximum / 100) + ' repair ceiling.' };
  }
  return { label, status: 'fits', detail: dollars.format(estimate / 100) + ' fits the ' + dollars.format(maximum / 100) + ' repair ceiling.' };
}

function utcRecordDate(value: string) {
  const parts = /^(\d{4}-\d{2}-\d{2})(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,9})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.exec(value);
  if (!parts) return null;
  const day = new Date(parts[1] + 'T00:00:00Z');
  const time = Date.parse(value);
  if (!Number.isFinite(time) || !Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== parts[1]) return null;
  return new Date(time).toISOString();
}

function compareRecordedOffers(buyers: readonly OfferBuyer[], offers: readonly ReferenceOffer[],
  target: number | null, seller: number | null, costs: number | null): OfferComparison[] {
  const directory = new Map(buyers.map(buyer => [buyer.id, buyer.name]));
  const comparisons: OfferComparison[] = [];
  for (const offer of offers) {
    const buyerName = directory.get(offer.buyerId);
    const amount = asCents(offer.amount);
    const occurredAt = utcRecordDate(offer.occurredAt);
    if (!buyerName || amount === null || amount === 0 || !occurredAt) continue;
    comparisons.push({
      buyerId: offer.buyerId, buyerName, amount: amount / 100, occurredAt,
      targetDifference: target === null ? null : (amount - target) / 100,
      modeledNet: seller === null || costs === null ? null : (amount - seller - costs) / 100,
    });
  }
  return comparisons.sort((a, b) => b.occurredAt.localeCompare(a.occurredAt) || a.buyerName.localeCompare(b.buyerName));
}

export function describeTargetDifference(value: number | null) {
  if (value === null) return 'Unknown';
  if (value === 0) return 'At target';
  return dollars.format(Math.abs(value)) + (value < 0 ? ' short of target' : ' above target');
}

export function calculateOfferCheck(property: OfferProperty, buyers: readonly OfferBuyer[], terms: OfferTerms,
  referenceOffers: readonly ReferenceOffer[] = []) {
  const seller = asCents(terms.sellerPrice);
  const costs = asCents(terms.operatorCosts);
  const margin = asCents(terms.targetMargin);
  const repairs = asCents(terms.repairs);
  const spread = costs !== null && margin !== null ? costs + margin : null;
  const target = seller !== null && spread !== null ? seller + spread : null;
  const results: BuyerCheck[] = buyers.map(buyer => {
    const minimum = asCents(buyer.minPrice);
    const maximum = asCents(buyer.maxPrice);
    const zip = textCriterion('ZIP', property.zip, buyer.zips);
    const type = textCriterion('Property type', property.propertyType, buyer.propertyTypes);
    const price = checkPrice(target, minimum, maximum);
    const rehab = checkRepairs(repairs, asCents(buyer.rehabMax));
    const criteria = [zip, type, price, rehab];
    const status = criteria.some(item => item.status === 'outside') ? 'outside'
      : criteria.some(item => item.status === 'unknown') ? 'unknown' : 'fits';
    // A buyer can support a different price even when the current ask misses their band.
    const plausible = zip.status === 'fits' && type.status === 'fits' && rehab.status === 'fits'
      && minimum !== null && maximum !== null && maximum >= minimum && spread !== null && maximum >= spread;
    const sellerCeiling = plausible ? (maximum - spread) / 100 : null;
    const profileUpdatedAt = buyer.observedAt ? utcRecordDate(buyer.observedAt) : null;
    return { id: buyer.id, name: buyer.name, profileUpdatedAt, status, criteria, sellerCeiling };
  });
  const order: Record<Verdict, number> = { fits: 0, unknown: 1, outside: 2 };
  results.sort((a, b) => order[a.status] - order[b.status] || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const ceiling = results.reduce<number | null>((best, buyer) =>
    buyer.sellerCeiling !== null && (best === null || best < buyer.sellerCeiling) ? buyer.sellerCeiling : best, null);
  const ceilingBuyers = ceiling === null ? [] : results.filter(buyer => buyer.sellerCeiling === ceiling).map(buyer => buyer.name);
  const fitCount = results.filter(buyer => buyer.status === 'fits').length;
  const unknownCount = results.filter(buyer => buyer.status === 'unknown').length;
  let nextStep: string;
  if (!buyers.length) nextStep = 'Add a permitted buyer profile with dated purchase criteria to check these terms.';
  else if (target === null || repairs === null || !property.zip?.trim() || !property.propertyType?.trim()) {
    nextStep = 'Complete the missing property or pricing details, then check the buyers again.';
  } else if (fitCount) {
    nextStep = 'Verify the repair estimate and the matching buyer’s current criteria before relying on this price.';
  } else if (unknownCount) {
    nextStep = 'Fill the gaps in the buyer profiles marked for verification. A missing limit can change the result.';
  } else if (ceiling !== null) {
    nextStep = 'Review the price gaps below and test revised terms before negotiating.';
  } else {
    nextStep = 'Review the failed criteria. Find a buyer whose geography, property type, repair budget and price range support this deal.';
  }
  const recordedOffers = compareRecordedOffers(buyers, referenceOffers, target, seller, costs);
  return { targetBuyerPrice: target === null ? null : target / 100, results, fitCount, unknownCount, ceiling, ceilingBuyers, nextStep, recordedOffers };
}

export function offerDecisionBrief(property: OfferProperty, terms: OfferTerms, buyers: readonly OfferBuyer[], contextLabel: string,
  referenceOffers: readonly ReferenceOffer[] = []) {
  const result = calculateOfferCheck(property, buyers, terms, referenceOffers);
  const lines = [
    'Sangam | Buyer price check', contextLabel,
    [property.label, property.zip, property.propertyType].filter(Boolean).join(' · ') || 'Property unspecified',
    '', ...Object.entries(offerFields).map(([key, label]) => {
      const value = asCents(terms[key as keyof OfferTerms]);
      return label + ': ' + formatOfferMoney(value === null ? null : value / 100);
    }),
    'Target buyer price (seller price + operator costs + target net margin): ' + formatOfferMoney(result.targetBuyerPrice),
    'Repairs are tested separately against each buyer’s limit.',
    '', 'Buyers fitting all four criteria: ' + result.fitCount + ' of ' + buyers.length,
  ];
  for (const buyer of result.results) {
    lines.push(buyer.name + ' | ' + ({ fits: 'Fits', outside: 'Outside criteria', unknown: 'Needs verification' })[buyer.status]);
    if (buyer.profileUpdatedAt) lines.push('  Buyer profile updated: ' + buyer.profileUpdatedAt);
    for (const item of buyer.criteria) lines.push('  ' + item.label + ': ' + item.detail);
  }
  if (result.recordedOffers.length) {
    lines.push('', 'Offer compared with your target', 'Dated replies are separate from current buyer criteria.');
    for (const offer of result.recordedOffers) {
      lines.push(offer.buyerName + ' | ' + offer.occurredAt + ' | ' + formatOfferMoney(offer.amount),
        '  Comparison: ' + describeTargetDifference(offer.targetDifference),
        '  Modeled net before tax (offer less seller price and operator costs): ' + formatOfferMoney(offer.modeledNet));
    }
  }
  lines.push('', 'Conditional seller ceiling: ' + formatOfferMoney(result.ceiling));
  if (result.ceiling !== null) lines.push('Based on ' + result.ceilingBuyers.join(', ') + ': highest qualifying buyer maximum less operator costs and target margin.');
  lines.push('Buyer criteria are planning assumptions. A buyer offer requires separate confirmation.', '', 'Next step: ' + result.nextStep, '');
  return lines.join('\n');
}
