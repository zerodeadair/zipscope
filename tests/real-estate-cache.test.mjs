import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRealEstateIntelligence, fetchPropertyTransactions } from '../src/services/realEstateIntelligence.ts';

const profile = {
  zip: '33558', zcta: '33558', population: 30000, medianAge: 38,
  medianHouseholdIncome: 85000, medianHomeValue: 400000, housingUnits: 12000,
  ownerOccupiedRate: 0.7, vacancyRate: 0.08, povertyRate: 0.1,
  averageCommuteMinutes: 24, bachelorsOrHigherRate: 0.4, highSchoolGradRate: 0.92,
  displayName: 'Test ZIP', sourceName: 'Test ACS snapshot', sourceYear: 2024,
  lastUpdated: '2026-11-29T12:00:00Z', place: null,
};

test('a refreshed source snapshot for the same ZIP recalculates housing intelligence', () => {
  const first = getRealEstateIntelligence(profile);
  assert.equal(getRealEstateIntelligence(profile), first);
  const refreshed = getRealEstateIntelligence({ ...profile, medianHomeValue: 800000, lastUpdated: '2026-11-29T13:00:00Z' });
  assert.notEqual(refreshed, first);
  assert.equal(refreshed.medianHomeValue, 800000);
  assert.notEqual(refreshed.comparableProperties[0].estimatedMarketValue, first.comparableProperties[0].estimatedMarketValue);
});

test('scenario histories are reused only for the same property snapshot', async () => {
  // The production service uses window.setTimeout; Node needs no browser runner.
  const originalWindow = globalThis.window; globalThis.window = { setTimeout };
  try {
    const property = getRealEstateIntelligence(profile).comparableProperties[0];
    const first = await fetchPropertyTransactions(property, profile.zip);
    assert.equal(await fetchPropertyTransactions(property, profile.zip), first);
    const changed = await fetchPropertyTransactions({ ...property, estimatedMarketValue: property.estimatedMarketValue * 2 }, profile.zip);
    assert.notEqual(changed, first);
    assert.ok(changed[0].salePrice > first[0].salePrice);
  } finally { if (originalWindow === undefined) delete globalThis.window; else globalThis.window = originalWindow; }
});
