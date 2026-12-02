import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateOfferCheck, describeTargetDifference, offerDecisionBrief, type OfferBuyer, type OfferTerms } from '../src/operations/offer-check';

const property = { zip: '92503', propertyType: 'SFR', label: 'Orange Grove bungalow' };
const base: OfferTerms = { sellerPrice: 400_000, operatorCosts: 5_000, targetMargin: 15_000, repairs: 42_000 };
const citrus: OfferBuyer = {
  id: 'citrus', name: 'Citrus House Co.', zips: ['92503'], propertyTypes: ['SFR'],
  minPrice: 300_000, maxPrice: 450_000, rehabMax: 50_000,
};
const foothill = { ...citrus, id: 'foothill', name: 'Foothill Renovations', maxPrice: 410_000, rehabMax: 80_000 };

test('uses purchase price and repairs independently, then shows the strongest conditional ceiling', () => {
  const result = calculateOfferCheck(property, [foothill, citrus], base);
  assert.equal(result.targetBuyerPrice, 420_000);
  assert.equal(result.fitCount, 1);
  assert.deepEqual(result.results.map(buyer => buyer.status), ['fits', 'outside']);
  assert.match(result.results[1].criteria[2].detail, /\$10,000 over the \$410,000 maximum/);
  assert.equal(result.ceiling, 430_000);
  assert.deepEqual(result.ceilingBuyers, ['Citrus House Co.']);

  const overrun = calculateOfferCheck(property, [citrus, foothill], { ...base, repairs: 55_000 });
  assert.equal(overrun.targetBuyerPrice, result.targetBuyerPrice);
  assert.equal(overrun.fitCount, 0);
  assert.equal(overrun.ceiling, 390_000);
  assert.deepEqual(overrun.ceilingBuyers, ['Foothill Renovations']);
  assert.match(overrun.results[0].criteria[3].detail, /\$5,000 over the \$50,000 repair ceiling/);
});

test('accepts exact minimum, maximum and repair limits, reports a one-cent gap without rounding to dollars', () => {
  const buyer = { ...citrus, minPrice: 420_000, maxPrice: 420_000, rehabMax: 42_000 };
  assert.equal(calculateOfferCheck(property, [buyer], base).fitCount, 1);
  const low = calculateOfferCheck(property, [buyer], { ...base, sellerPrice: 399_999.99 });
  assert.match(low.results[0].criteria[2].detail, /\$0.01 below the \$420,000 minimum/);
  const high = calculateOfferCheck(property, [buyer], { ...base, repairs: 42_000.01, sellerPrice: 400_000.01 });
  assert.match(high.results[0].criteria[2].detail, /\$0.01 over/);
  assert.match(high.results[0].criteria[3].detail, /\$0.01 over/);
  assert.equal(high.ceiling, null);
});

test('keeps missing or impossible terms unknown and excludes incomplete criteria from the ceiling', () => {
  for (const key of ['minPrice', 'maxPrice', 'rehabMax', 'propertyTypes', 'zips'] as const) {
    const result = calculateOfferCheck(property, [{ ...citrus, [key]: null }], base);
    assert.equal(result.results[0].status, 'unknown', key);
    assert.equal(result.ceiling, null, key);
  }
  for (const key of ['zip', 'propertyType'] as const) {
    const result = calculateOfferCheck({ ...property, [key]: '' }, [citrus], base);
    assert.equal(result.unknownCount, 1, key);
    assert.equal(result.ceiling, null, key);
  }
  const reversed = calculateOfferCheck(property, [{ ...citrus, minPrice: 500_000 }], base);
  assert.equal(reversed.results[0].status, 'unknown');
  assert.equal(reversed.ceiling, null);
  const capped = calculateOfferCheck(property, [{ ...foothill, minPrice: null }], base);
  assert.equal(capped.results[0].status, 'outside');
  assert.equal(capped.ceiling, null);
  const unsupported = calculateOfferCheck(property, [citrus], { ...base, operatorCosts: 600_000 });
  assert.equal(unsupported.fitCount, 0);
  assert.equal(unsupported.ceiling, null);
});

test('calculates independent values while honoring unknown, malformed and explicit zero inputs', () => {
  for (const bad of [null, -1, NaN, Infinity, 2.345, 100_000_001]) {
    const result = calculateOfferCheck(property, [citrus], { ...base, sellerPrice: bad });
    assert.equal(result.fitCount, 0);
    assert.equal(result.unknownCount, 1);
    assert.equal(result.targetBuyerPrice, null);
    assert.equal(result.ceiling, 430_000);
  }
  const missingRepairs = calculateOfferCheck(property, [citrus], { ...base, repairs: null });
  assert.equal(missingRepairs.targetBuyerPrice, 420_000);
  assert.equal(missingRepairs.ceiling, null);
  const noMargin = calculateOfferCheck(property, [citrus], { ...base, targetMargin: null });
  assert.equal(noMargin.targetBuyerPrice, null);
  assert.equal(noMargin.ceiling, null);
  const zero = calculateOfferCheck(property, [citrus], { ...base, operatorCosts: 0, targetMargin: 0, repairs: 0 });
  assert.equal(zero.targetBuyerPrice, 400_000);
  assert.equal(zero.ceiling, 450_000);
  assert.equal(zero.fitCount, 1);
  const cents = calculateOfferCheck(property, [], { sellerPrice: 0.1, targetMargin: 0.2, operatorCosts: 0, repairs: 0 });
  assert.equal(cents.targetBuyerPrice, 0.3);
  assert.match(cents.nextStep, /Add a permitted buyer profile/);
});

test('limits the ceiling to buyers matching ZIP, property type, repairs and a feasible price band', () => {
  const otherZip = { ...citrus, id: 'zip', zips: ['91762'], maxPrice: 1_000_000 };
  const otherType = { ...citrus, id: 'type', propertyTypes: ['Duplex'], maxPrice: 1_100_000 };
  const otherRepairs = { ...citrus, id: 'repairs', rehabMax: 10_000, maxPrice: 1_200_000 };
  const normalized = { ...citrus, name: 'Sample A', propertyTypes: [' sfr '] };
  const peer = { ...citrus, id: 'peer', name: 'Sample B' };
  const buyers = Object.freeze([otherRepairs, otherType, otherZip, peer, normalized]);
  const result = calculateOfferCheck(property, buyers, base);
  assert.equal(result.fitCount, 2);
  assert.equal(result.ceiling, 430_000);
  assert.deepEqual(result.ceilingBuyers, ['Sample A', 'Sample B']);
  assert.deepEqual(buyers.map(buyer => buyer.id), ['repairs', 'type', 'zip', 'peer', 'citrus']);
});

test('exports the active assumptions, fit reasons, conditional ceiling and next step without contact fields', () => {
  const named = { ...citrus, phone: '555-0100', email: 'person@example.test' };
  const text = offerDecisionBrief(property, { ...base, repairs: 55_000 }, [named, foothill], 'Fictional DEV scenario');
  for (const expected of ['Fictional DEV scenario', 'Orange Grove bungalow', '$55,000', 'Target net assignment margin: $15,000',
    '0 of 2', '$10,000 over', '$5,000 over', 'Conditional seller ceiling: $390,000', 'Next step:']) assert.ok(text.includes(expected), expected);
  assert.doesNotMatch(text, /555-0100|person@example/);
  const missing = offerDecisionBrief(property, { ...base, operatorCosts: null }, [], 'Private workspace scenario');
  assert.match(missing, /Operator costs: Unknown/);
  assert.match(missing, /Conditional seller ceiling: Unknown/);
});

test('compares only admitted, valid offers; a recorded reply survives changes to current buying criteria', () => {
  const reply = { buyerId: citrus.id, amount: 414_000, occurredAt: '2026-12-01T23:30:00-08:00' };
  const others = [
    { ...reply, buyerId: 'unknown' }, { ...reply, amount: 0 }, { ...reply, amount: Infinity },
    { ...reply, occurredAt: '2026-02-30' }, { ...reply, occurredAt: '2026-13-01' },
    { ...reply, occurredAt: '2026-12-01T23:30:00' },
  ];
  const after = calculateOfferCheck(property, [citrus, foothill], { ...base, repairs: 55_000 }, [reply, ...others]);
  assert.equal(after.fitCount, 0);
  assert.deepEqual(after.recordedOffers, [{
    buyerId: citrus.id, buyerName: citrus.name, amount: 414_000, occurredAt: '2026-12-02T07:30:00.000Z',
    targetDifference: -6_000, modeledNet: 9_000,
  }]);
  const brief = offerDecisionBrief(property, base, [citrus], 'Fictional DEV scenario', [reply, ...others]);
  assert.match(brief, /Offer compared with your target/);
  assert.match(brief, /\$6,000 short of target/);
  assert.match(brief, /Modeled net before tax .*: \$9,000/);
  assert.doesNotMatch(brief, /2026-02-30/);
});

test('keeps offer evidence, target variance, and net independent when only some assumptions are known', () => {
  const offers = [
    { buyerId: citrus.id, amount: 420_000, occurredAt: '2026-12-01' },
    { buyerId: foothill.id, amount: 420_000.01, occurredAt: '2026-12-02' },
  ];
  const model = (terms: OfferTerms) => calculateOfferCheck(property, [citrus, foothill], terms, offers).recordedOffers;
  const full = model(base);
  assert.equal(full[0].buyerId, foothill.id);
  assert.equal(describeTargetDifference(full[0].targetDifference), '$0.01 above target');
  assert.equal(describeTargetDifference(full[1].targetDifference), 'At target');
  const unknownMargin = model({ ...base, targetMargin: null });
  assert.equal(unknownMargin[1].targetDifference, null);
  assert.equal(unknownMargin[1].modeledNet, 15_000);
  for (const key of ['sellerPrice', 'operatorCosts'] as const) {
    const unknownCost = model({ ...base, [key]: null });
    assert.equal(unknownCost[0].amount, 420_000.01);
    assert.equal(unknownCost[0].targetDifference, null);
    assert.equal(unknownCost[0].modeledNet, null);
  }
  assert.equal(model({ ...base, sellerPrice: 425_000 })[1].modeledNet, -10_000);
});

test('shows dated buyer profiles without treating a past edit as new verification or expiring otherwise matching criteria', () => {
  const older = { ...citrus, observedAt: '2020-05-10T21:00:00-07:00' };
  const invalid = { ...foothill, observedAt: '2026-02-31' };
  const check = calculateOfferCheck(property, [older, invalid], base);
  assert.equal(check.fitCount, 1);
  assert.equal(check.ceiling, 430_000);
  assert.equal(check.results[0].profileUpdatedAt, '2020-05-11T04:00:00.000Z');
  assert.equal(check.results[1].profileUpdatedAt, null);
  const brief = offerDecisionBrief(property, base, [older, invalid], 'Private workspace scenario');
  assert.match(brief, /Buyer profile updated: 2020-05-11T04:00:00.000Z/);
  assert.doesNotMatch(brief, /2026-02-31|Buyer verified/);
});
