import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildDocumentTitle, parseRoute } from './router.ts';
import {
  buildJsonLdGraph,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
  isValidClarityId,
  isValidGa4Id,
  isValidGtmId,
  isValidIndexNowKey,
  PAGE_SEO_DEFAULTS,
  parseBlogSectionsText,
  parseFaqText,
  safeHref,
  SITE_SETTINGS_DEFAULT,
  slugifyId,
} from './seo-engine.ts';

describe('seo-engine validators and sanitizers', () => {
  it('blocks unsafe URL schemes and accepts http/https/relative paths', () => {
    assert.equal(safeHref('https://example.com/page'), 'https://example.com/page');
    assert.equal(safeHref('/case-studies/de-cpm'), '/case-studies/de-cpm');
    assert.equal(safeHref('mailto:test@example.com'), 'mailto:test@example.com');
    assert.equal(safeHref('javascript:alert(1)'), undefined);
    assert.equal(safeHref('data:text/html,<script>alert(1)</script>'), undefined);
    assert.equal(safeHref('//evil.example/x'), undefined);
  });

  it('validates analytics and IndexNow IDs strictly', () => {
    assert.equal(isValidGa4Id('G-AB12CD34EF'), true);
    assert.equal(isValidGa4Id('bad-id'), false);
    assert.equal(isValidGtmId('GTM-ABC1234'), true);
    assert.equal(isValidGtmId('GTM-1'), false);
    assert.equal(isValidClarityId('abc1234567'), true);
    assert.equal(isValidClarityId('<script>'), false);
    assert.equal(isValidIndexNowKey('my-indexnow-key-2026'), true);
    assert.equal(isValidIndexNowKey('short'), false);
  });

  it('slugifies titles safely for database document IDs', () => {
    assert.equal(slugifyId('DE-CPM Construction SaaS (v1.0)!'), 'de-cpm-construction-saas-v1-0');
  });

  it('parses FAQ blocks and blog markdown sections', () => {
    const faqs = parseFaqText(
      'Q: What is DE-CPM?\nA: Construction project management software.\n\nQ: How many portals?\nA: Nine role-specific portals.',
    );
    assert.equal(faqs.length, 2);
    assert.equal(faqs[0].question, 'What is DE-CPM?');

    const sections = parseBlogSectionsText(
      '## Architecture\nFirst paragraph.\n\n- Bullet one\n- Bullet two',
    );
    assert.equal(sections.length, 1);
    assert.equal(sections[0].heading, 'Architecture');
    assert.deepEqual(sections[0].bullets, ['Bullet one', 'Bullet two']);
  });
});

describe('seo-engine generators', () => {
  it('generates robots.txt respecting AI crawler toggle', () => {
    const allowed = buildRobotsTxt({ ...SITE_SETTINGS_DEFAULT, allowAiCrawlers: true });
    assert.match(allowed, /User-agent: GPTBot\nAllow: \//);
    assert.match(allowed, /Disallow: \/admin/);
    assert.match(allowed, /Sitemap: https:\/\/.*\/sitemap\.xml/);

    const blocked = buildRobotsTxt({ ...SITE_SETTINGS_DEFAULT, allowAiCrawlers: false });
    assert.match(blocked, /User-agent: GPTBot\nDisallow: \//);
  });

  it('generates sitemap.xml excluding noindex pages and drafts', () => {
    const xml = buildSitemapXml({
      settings: SITE_SETTINGS_DEFAULT,
      pages: PAGE_SEO_DEFAULTS,
      caseStudies: [
        { slug: 'de-cpm', publishStatus: 'published', robotsIndex: true },
        { slug: 'secret-draft', publishStatus: 'draft', robotsIndex: true },
        { slug: 'hidden-case', publishStatus: 'published', robotsIndex: false },
      ],
      blogPosts: [{ slug: 'geo-post', publishStatus: 'published', robotsIndex: true }],
    });
    assert.match(xml, /\/case-studies\/de-cpm<\/loc>/);
    assert.match(xml, /\/blog\/geo-post<\/loc>/);
    assert.doesNotMatch(xml, /secret-draft/);
    assert.doesNotMatch(xml, /hidden-case/);
    assert.doesNotMatch(xml, /privacy-policy/);
  });

  it('generates llms.txt and FAQPage JSON-LD graph', () => {
    const llms = buildLlmsTxt({
      settings: SITE_SETTINGS_DEFAULT,
      pages: PAGE_SEO_DEFAULTS,
      caseStudies: [{ slug: 'de-cpm', publishStatus: 'published', robotsIndex: true }],
      blogPosts: [{ slug: 'geo-post', publishStatus: 'published', robotsIndex: true }],
    });
    assert.match(llms, /# Ishwar B\. Mule/);
    assert.match(llms, /\/case-studies\/de-cpm/);

    const graph = buildJsonLdGraph({
      settings: SITE_SETTINGS_DEFAULT,
      canonicalUrl: 'https://example.com/blog/geo-post',
      pageTitle: 'GEO Post',
      description: 'Summary',
      faqText: 'Q: Does it emit FAQPage?\nA: Yes.',
    }) as { '@graph': Array<{ '@type': string }> };
    assert.ok(graph['@graph'].some((n) => n['@type'] === 'FAQPage'));
    assert.ok(graph['@graph'].some((n) => n['@type'] === 'Organization'));
  });

  it('excludes private admin routes from robots.txt, sitemap.xml, and llms.txt', () => {
    const robots = buildRobotsTxt({ ...SITE_SETTINGS_DEFAULT, allowAiCrawlers: true });
    assert.match(robots, /Disallow: \/console-im-ops/);
    assert.match(robots, /Disallow: \/admin/);

    const pagesWithAdmin = [
      ...PAGE_SEO_DEFAULTS,
      {
        pageKey: 'admin',
        path: '/console-im-ops',
        label: 'Admin',
        robotsIndex: true,
        robotsFollow: false,
        changeFreq: 'monthly' as const,
      },
    ];
    const xml = buildSitemapXml({
      settings: SITE_SETTINGS_DEFAULT,
      pages: pagesWithAdmin,
      caseStudies: [],
      blogPosts: [],
    });
    assert.doesNotMatch(xml, /console-im-ops/);
    assert.doesNotMatch(xml, /\/admin/);

    const llms = buildLlmsTxt({
      settings: SITE_SETTINGS_DEFAULT,
      pages: pagesWithAdmin,
      caseStudies: [],
      blogPosts: [],
    });
    assert.doesNotMatch(llms, /console-im-ops/);
  });

  it('routes /console-im-ops to admin and hides /admin', () => {
    assert.deepEqual(parseRoute('/console-im-ops'), { page: 'admin' });
    assert.deepEqual(parseRoute('/console-im-ops/'), { page: 'admin' });
    assert.deepEqual(parseRoute('/admin'), { page: 'not-found', path: '/admin' });
    assert.deepEqual(parseRoute('/admin-panel/'), { page: 'not-found', path: '/admin-panel' });
    assert.equal(buildDocumentTitle('Ishwar B. Mule', { page: 'admin' }), 'Operations Console');
  });

  it('routes /brandkit and includes it in indexing generators', () => {
    assert.deepEqual(parseRoute('/brandkit'), { page: 'brandkit' });
    assert.deepEqual(parseRoute('/brand-kit/'), { page: 'brandkit' });
    assert.match(buildDocumentTitle('Ishwar B. Mule', { page: 'brandkit' }), /Brand Kit/);

    const robots = buildRobotsTxt({ ...SITE_SETTINGS_DEFAULT, allowAiCrawlers: true });
    assert.doesNotMatch(robots, /Disallow: \/brandkit/);
    assert.doesNotMatch(robots, /Disallow: \/brand-kit/);

    const xml = buildSitemapXml({
      settings: SITE_SETTINGS_DEFAULT,
      pages: PAGE_SEO_DEFAULTS,
      caseStudies: [],
      blogPosts: [],
    });
    assert.match(xml, /\/brandkit<\/loc>/);

    const llms = buildLlmsTxt({
      settings: SITE_SETTINGS_DEFAULT,
      pages: PAGE_SEO_DEFAULTS,
      caseStudies: [],
      blogPosts: [],
    });
    assert.match(llms, /\/brandkit\)/);
  });
});
