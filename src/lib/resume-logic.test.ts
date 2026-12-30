import test from 'node:test';
import assert from 'node:assert/strict';
import { EXPERIENCE_ENTRIES, WEB_BUILDS } from './resume-data';
import {
  computeCategoryCounts,
  computeTenureMonths,
  filterExperience,
  filterWebBuilds,
  formatTenure,
} from './resume-logic';

test('filterWebBuilds returns all 6 sites when category is all', () => {
  const result = filterWebBuilds(WEB_BUILDS, 'all');
  assert.equal(result.length, 6);
});

test('filterWebBuilds isolates erp-saas, commerce-brand, and institutional builds', () => {
  assert.equal(filterWebBuilds(WEB_BUILDS, 'erp-saas').length, 2);
  assert.equal(filterWebBuilds(WEB_BUILDS, 'commerce-brand').length, 3);
  assert.equal(filterWebBuilds(WEB_BUILDS, 'institutional').length, 1);
});

test('filterWebBuilds matches search query case-insensitively', () => {
  const result = filterWebBuilds(WEB_BUILDS, 'all', 'garware');
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'site-carmaxx');
});

test('filterExperience separates engineering and growth tracks', () => {
  const eng = filterExperience(EXPERIENCE_ENTRIES, 'engineering');
  const growth = filterExperience(EXPERIENCE_ENTRIES, 'growth');
  assert.equal(eng.length, 1);
  assert.equal(eng[0].id, 'exp-2026-freelance');
  assert.equal(growth.length, EXPERIENCE_ENTRIES.length - 1);
});

test('filterExperience finds specific systems inside highlights', () => {
  const result = filterExperience(EXPERIENCE_ENTRIES, 'all', '26,142');
  assert.equal(result.length, 1);
  assert.equal(result[0].period, 'May 2025 - Present');
});

test('computeTenureMonths calculates inclusive month spans', () => {
  const freelance = EXPERIENCE_ENTRIES.find((e) => e.id === 'exp-2026-freelance');
  assert.ok(freelance);
  assert.equal(computeTenureMonths(freelance), 20);
  assert.equal(formatTenure(8), '8 mo');
  assert.equal(formatTenure(12), '1 yr');
  assert.equal(formatTenure(15), '1 yr 3 mo');
  assert.equal(formatTenure(0), '0 mo');
});

test('computeCategoryCounts sums accurately to total builds', () => {
  const counts = computeCategoryCounts(WEB_BUILDS);
  assert.equal(counts.all, 6);
  assert.equal(
    counts['erp-saas'] + counts['commerce-brand'] + counts.institutional,
    counts.all,
  );
});
