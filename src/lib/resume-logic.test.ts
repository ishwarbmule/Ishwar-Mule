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
import { buildDocumentTitle, getActiveNavSection, parseRoute } from './router';
import {
  buildCloudinaryUrl,
  CLOUDINARY_CREATIVES,
  computeCategorySummaries,
  computeClientSummaries,
  filterCloudinaryAssets,
  formatAssetSize,
  getOrientationLabel,
  groupAssetsByCategory,
} from './cloudinary';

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

test('parseRoute resolves all top-level and detail routes accurately', () => {
  assert.deepEqual(parseRoute('/'), { page: 'home' });
  assert.deepEqual(parseRoute('/portfolio/'), { page: 'portfolio' });
  assert.deepEqual(parseRoute('/case-studies'), { page: 'case-studies' });
  assert.deepEqual(parseRoute('/case-studies/dmk-mart-erp'), {
    page: 'case-study-detail',
    slug: 'dmk-mart-erp',
  });
  assert.deepEqual(parseRoute('/blog'), { page: 'blog' });
  assert.deepEqual(parseRoute('/newsroom'), { page: 'blog' });
  assert.deepEqual(parseRoute('/blog/geo-gso-aio-vs-traditional-seo'), {
    page: 'blog-detail',
    slug: 'geo-gso-aio-vs-traditional-seo',
  });
  assert.deepEqual(parseRoute('/contact'), { page: 'contact' });
  assert.deepEqual(parseRoute('/contact-us'), { page: 'contact' });
  assert.deepEqual(parseRoute('/privacy-policy'), { page: 'privacy' });
  assert.deepEqual(parseRoute('/terms'), { page: 'terms' });
  assert.deepEqual(parseRoute('/terms-and-conditions'), { page: 'terms' });
  assert.deepEqual(parseRoute('/unknown/route'), { page: 'not-found', path: '/unknown/route' });
});

test('getActiveNavSection and buildDocumentTitle handle detail and legal routes', () => {
  assert.equal(getActiveNavSection({ page: 'case-study-detail', slug: 'de-cpm' }), 'case-studies');
  assert.equal(getActiveNavSection({ page: 'blog-detail', slug: 'post' }), 'blog');
  assert.equal(getActiveNavSection({ page: 'privacy' }), null);
  assert.equal(
    buildDocumentTitle('Ishwar B. Mule', { page: 'case-study-detail', slug: 'de-cpm' }, 'DE-CPM'),
    'DE-CPM | Case Study | Ishwar B. Mule',
  );
  assert.equal(
    buildDocumentTitle('Ishwar B. Mule', { page: 'terms' }),
    'Terms & Conditions | Ishwar B. Mule',
  );
  assert.deepEqual(parseRoute('/drive'), { page: 'not-found', path: '/drive' });
  assert.deepEqual(parseRoute('/creative-designs'), { page: 'not-found', path: '/creative-designs' });
});

test('cloudinary helpers optimize delivery URLs, group categories, and filter archive assets', () => {
  const sample = 'https://res.cloudinary.com/ishwar007/image/upload/v1700000000/creative-designs/akc-foods/sample.png';
  assert.equal(
    buildCloudinaryUrl(sample, { width: 720, quality: 'auto' }),
    'https://res.cloudinary.com/ishwar007/image/upload/f_auto,q_auto,c_limit,w_720/v1700000000/creative-designs/akc-foods/sample.png',
  );
  assert.equal(buildCloudinaryUrl('https://example.com/image.png', { width: 400 }), 'https://example.com/image.png');
  assert.equal(formatAssetSize(512), '512 B');
  assert.equal(formatAssetSize(2048), '2 KB');
  assert.equal(formatAssetSize(2 * 1024 * 1024), '2.00 MB');
  assert.equal(getOrientationLabel('landscape'), 'Horizontal');
  assert.equal(getOrientationLabel('portrait'), 'Portrait');
  assert.equal(getOrientationLabel('square'), 'Square');

  assert.equal(CLOUDINARY_CREATIVES.length, 100);

  const clients = computeClientSummaries(CLOUDINARY_CREATIVES);
  assert.equal(
    clients.reduce((sum, c) => sum + c.count, 0),
    100,
  );

  const categories = computeCategorySummaries(CLOUDINARY_CREATIVES);
  assert.deepEqual(
    categories.map((c) => [c.slug, c.count]),
    [
      ['brand-identity', 5],
      ['brand-marketing', 21],
      ['social-media', 28],
      ['paid-ads', 24],
      ['promotional', 22],
    ],
  );

  const groups = groupAssetsByCategory(CLOUDINARY_CREATIVES);
  assert.equal(groups.length, 5);
  assert.equal(
    groups.reduce((sum, g) => sum + g.items.length, 0),
    100,
  );

  assert.equal(
    filterCloudinaryAssets(CLOUDINARY_CREATIVES, { clientSlug: 'rocomamas', orientation: 'square' }).length,
    14,
  );
  assert.equal(
    filterCloudinaryAssets(CLOUDINARY_CREATIVES, { orientation: 'portrait' }).length,
    8,
  );
  assert.equal(
    filterCloudinaryAssets(CLOUDINARY_CREATIVES, { orientation: 'landscape' }).length,
    17,
  );
  assert.equal(
    filterCloudinaryAssets(CLOUDINARY_CREATIVES, { categorySlug: 'paid-ads', query: 'polymint' }).length,
    11,
  );
});

