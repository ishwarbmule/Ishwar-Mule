import { useEffect } from 'react';
import { PROFILE } from '@/src/lib/resume-data';
import { resolveMediaUrl } from '@/src/lib/media-resolver';
import { buildDocumentTitle, type RouteMatch } from '@/src/lib/router';
import { useCms } from '@/src/lib/cms-context';
import {
  buildJsonLdGraph,
  isValidClarityId,
  isValidGa4Id,
  isValidGtmId,
  normalizeSiteUrl,
  safeHref,
} from '@/src/lib/seo-engine';

interface SeoHeadProps {
  route: RouteMatch;
}

function upsertMeta(attr: 'name' | 'property', key: string, content?: string) {
  const selector = `meta[${attr}="${key}"]`;
  const existing = document.head.querySelector(selector);
  const clean = (content || '').trim();
  if (!clean) {
    existing?.remove();
    return;
  }
  const el = existing || document.createElement('meta');
  el.setAttribute(attr, key);
  el.setAttribute('content', clean);
  if (!existing) document.head.appendChild(el);
}

function upsertCanonical(href: string) {
  const existing = document.head.querySelector('link[rel="canonical"]');
  const el = existing || document.createElement('link');
  el.setAttribute('rel', 'canonical');
  el.setAttribute('href', href);
  if (!existing) document.head.appendChild(el);
}

function upsertJsonLd(id: string, data: Record<string, unknown> | null) {
  const existing = document.getElementById(id);
  if (!data) {
    existing?.remove();
    return;
  }
  const el = (existing as HTMLScriptElement | null) || document.createElement('script');
  el.id = id;
  el.type = 'application/ld+json';
  el.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(el);
}

function ensureGa4Script(rawId?: string) {
  const id = (rawId || '').trim().toUpperCase();
  const scriptId = 'cms-ga4-loader';
  if (!isValidGa4Id(id)) return;
  if (document.getElementById(scriptId)?.getAttribute('data-ga-id') === id) return;
  document.getElementById(scriptId)?.remove();
  const loader = document.createElement('script');
  loader.id = scriptId;
  loader.async = true;
  loader.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  loader.setAttribute('data-ga-id', id);
  document.head.appendChild(loader);

  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = (...args: unknown[]) => {
    w.dataLayer?.push(args);
  };
  w.gtag('js', new Date());
  w.gtag('config', id, { anonymize_ip: true });
}

function ensureGtmScript(rawId?: string) {
  const id = (rawId || '').trim().toUpperCase();
  const scriptId = 'cms-gtm-loader';
  if (!isValidGtmId(id)) return;
  if (document.getElementById(scriptId)?.getAttribute('data-gtm-id') === id) return;
  document.getElementById(scriptId)?.remove();
  const w = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
  w.dataLayer = w.dataLayer || [];
  w.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const loader = document.createElement('script');
  loader.id = scriptId;
  loader.async = true;
  loader.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`;
  loader.setAttribute('data-gtm-id', id);
  document.head.appendChild(loader);
}

function ensureClarityScript(rawId?: string) {
  const id = (rawId || '').trim();
  const scriptId = 'cms-clarity-loader';
  if (!isValidClarityId(id)) return;
  if (document.getElementById(scriptId)?.getAttribute('data-clarity-id') === id) return;
  document.getElementById(scriptId)?.remove();
  const w = window as unknown as Record<string, unknown>;
  if (!w.clarity) {
    const queueFn = (...args: unknown[]) => {
      ((queueFn as unknown as { q: unknown[] }).q = (queueFn as unknown as { q: unknown[] }).q || []).push(args);
    };
    w.clarity = queueFn;
  }
  const loader = document.createElement('script');
  loader.id = scriptId;
  loader.async = true;
  loader.src = `https://www.clarity.ms/tag/${encodeURIComponent(id)}`;
  loader.setAttribute('data-clarity-id', id);
  document.head.appendChild(loader);
}

export function SeoHead({ route }: SeoHeadProps) {
  const { siteSettings, pageSeoMap, caseStudies, blogPosts } = useCms();

  useEffect(() => {
    const baseUrl = normalizeSiteUrl(siteSettings.siteUrl);

    if (route.page === 'admin') {
      document.title = 'Operations Console';
      upsertMeta('name', 'robots', 'noindex, nofollow, noarchive, nosnippet');
      upsertMeta('name', 'description', '');
      upsertMeta('name', 'keywords', '');
      upsertMeta('property', 'og:title', '');
      upsertMeta('property', 'og:description', '');
      upsertMeta('property', 'og:url', '');
      upsertMeta('property', 'og:image', '');
      document.head.querySelector('link[rel="canonical"]')?.remove();
      upsertJsonLd('cms-jsonld-graph', null);
      return;
    }

    let pageKey = 'home';
    let routePath = '/';
    let detailTitle: string | undefined;
    let overrideTitle: string | undefined;
    let overrideDesc: string | undefined;
    let overrideKeywords: string | undefined;
    let overrideCanonical: string | undefined;
    let overrideDirectAnswer: string | undefined;
    let overrideEntitySummary: string | undefined;
    let overrideFaqText: string | undefined;
    let overrideOgImage: string | undefined;
    let robotsIndex = true;
    let robotsFollow = true;
    let pageType = 'WebPage';
    let breadcrumbs: Array<{ name: string; url: string }> | undefined;
    let articleMeta:
      | {
          type: string;
          headline: string;
          datePublished?: string;
          imageUrl?: string;
          keywords?: string;
          featureList?: string[];
          operatingSystem?: string;
          applicationCategory?: string;
        }
      | undefined;

    if (route.page === 'portfolio') {
      pageKey = 'portfolio';
      routePath = '/portfolio';
      breadcrumbs = [
        { name: 'Home', url: `${baseUrl}/` },
        { name: 'Portfolio', url: `${baseUrl}/portfolio` },
      ];
    } else if (route.page === 'case-studies') {
      pageKey = 'case-studies';
      routePath = '/case-studies';
      breadcrumbs = [
        { name: 'Home', url: `${baseUrl}/` },
        { name: 'Case Studies', url: `${baseUrl}/case-studies` },
      ];
    } else if (route.page === 'blog') {
      pageKey = 'blog';
      routePath = '/blog';
    } else if (route.page === 'contact') {
      pageKey = 'contact';
      routePath = '/contact';
    } else if (route.page === 'privacy') {
      pageKey = 'privacy';
      routePath = '/privacy-policy';
    } else if (route.page === 'terms') {
      pageKey = 'terms';
      routePath = '/terms';
    } else if (route.page === 'case-study-detail') {
      pageKey = 'case-studies';
      routePath = `/case-studies/${encodeURIComponent(route.slug)}`;
      const cs = caseStudies.find((c) => c.slug === route.slug);
      if (cs) {
        detailTitle = cs.shortTitle;
        overrideTitle = cs.seoTitle || `${cs.title} | Case Study | ${siteSettings.siteName}`;
        overrideDesc = cs.seoDescription || cs.directAnswer || cs.summary;
        overrideKeywords = cs.seoKeywords || cs.stack.join(', ');
        overrideCanonical = cs.canonicalUrl;
        overrideDirectAnswer = cs.directAnswer || cs.summary;
        overrideEntitySummary = cs.entityNames || `${cs.client} · ${cs.categoryLabel}`;
        overrideFaqText = cs.faqText;
        const resolvedCsImg = resolveMediaUrl(cs.media.src, { width: 1200 });
        overrideOgImage = resolvedCsImg;
        robotsIndex = cs.robotsIndex !== false;
        pageType = cs.jsonLdType || 'CreativeWork';
        breadcrumbs = [
          { name: 'Home', url: `${baseUrl}/` },
          { name: 'Case Studies', url: `${baseUrl}/case-studies` },
          { name: cs.shortTitle, url: `${baseUrl}${routePath}` },
        ];
        articleMeta = {
          type: cs.jsonLdType || 'CreativeWork',
          headline: cs.title,
          imageUrl: resolvedCsImg,
          keywords: overrideKeywords,
          featureList: cs.jsonLdType === 'SoftwareApplication' ? cs.deliverables : undefined,
          applicationCategory: cs.jsonLdType === 'SoftwareApplication' ? 'BusinessApplication' : undefined,
          operatingSystem: cs.jsonLdType === 'SoftwareApplication' ? 'Web, Android, iOS (PWA)' : undefined,
        };
      }
    } else if (route.page === 'blog-detail') {
      pageKey = 'blog';
      routePath = `/blog/${encodeURIComponent(route.slug)}`;
      const post = blogPosts.find((p) => p.slug === route.slug);
      if (post) {
        const resolvedPostImg = resolveMediaUrl(post.media.src, { width: 1200 });
        detailTitle = post.title;
        overrideTitle = post.seoTitle || `${post.title} | Blog | ${siteSettings.siteName}`;
        overrideDesc = post.seoDescription || post.directAnswer || post.excerpt;
        overrideKeywords = post.seoKeywords || post.categoryLabel;
        overrideCanonical = post.canonicalUrl;
        overrideDirectAnswer = post.directAnswer || post.excerpt;
        overrideEntitySummary = post.entityNames || post.categoryLabel;
        overrideFaqText = post.faqText;
        overrideOgImage = resolvedPostImg;
        robotsIndex = post.robotsIndex !== false;
        pageType = post.jsonLdType || 'BlogPosting';
        articleMeta = {
          type: post.jsonLdType || 'BlogPosting',
          headline: post.title,
          datePublished: post.publishedDate,
          imageUrl: resolvedPostImg,
          keywords: overrideKeywords,
        };
      }
    } else if (route.page === 'brandkit') {
      pageKey = 'brandkit';
      routePath = '/brandkit';
    } else if (route.page === 'not-found') {
      robotsIndex = false;
      robotsFollow = false;
      routePath = route.path;
    }

    const pageConfig = pageSeoMap[pageKey];
    const title =
      overrideTitle ||
      pageConfig?.title ||
      buildDocumentTitle(siteSettings.siteName || PROFILE.fullName, route, detailTitle);
    const description =
      overrideDesc || pageConfig?.description || PROFILE.summary;
    const keywords = overrideKeywords || pageConfig?.keywords || '';
    const canonicalSafe = overrideCanonical ? safeHref(overrideCanonical) : pageConfig?.canonicalUrl ? safeHref(pageConfig.canonicalUrl) : undefined;
    const canonicalUrl = canonicalSafe && canonicalSafe.startsWith('http')
      ? canonicalSafe
      : `${baseUrl}${routePath === '/' ? '' : routePath}`;
    const ogImage = overrideOgImage || pageConfig?.ogImage || siteSettings.defaultOgImage || '';
    const ogSafe = safeHref(ogImage);
    const resolvedOgImage = ogSafe
      ? ogSafe.startsWith('http')
        ? ogSafe
        : ogSafe.startsWith('/')
          ? `${baseUrl}${ogSafe}`
          : ''
      : '';
    const resolvedRobotsIndex = overrideTitle ? robotsIndex : (pageConfig?.robotsIndex ?? robotsIndex);
    const resolvedRobotsFollow = pageConfig?.robotsFollow ?? robotsFollow;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', keywords);
    upsertMeta(
      'name',
      'robots',
      `${resolvedRobotsIndex ? 'index' : 'noindex'}, ${resolvedRobotsFollow ? 'follow' : 'nofollow'}`,
    );
    upsertCanonical(canonicalUrl);

    upsertMeta('property', 'og:type', articleMeta ? 'article' : 'website');
    upsertMeta('property', 'og:title', pageConfig?.ogTitle && !overrideTitle ? pageConfig.ogTitle : title);
    upsertMeta('property', 'og:description', pageConfig?.ogDescription && !overrideDesc ? pageConfig.ogDescription : description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:site_name', siteSettings.siteName || PROFILE.fullName);
    upsertMeta('property', 'og:image', resolvedOgImage);

    upsertMeta('name', 'twitter:card', resolvedOgImage ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedOgImage);

    // Search Console / Webmaster verification tags
    upsertMeta('name', 'google-site-verification', siteSettings.googleSiteVerification);
    upsertMeta('name', 'msvalidate.01', siteSettings.bingSiteVerification);
    upsertMeta('name', 'yandex-verification', siteSettings.yandexSiteVerification);

    // Analytics loaders (format-validated public IDs only)
    ensureGa4Script(siteSettings.ga4MeasurementId);
    ensureGtmScript(siteSettings.gtmContainerId);
    ensureClarityScript(siteSettings.clarityProjectId);

    // JSON-LD Entity, AEO, GEO, Breadcrumb, SoftwareApplication & FAQ Graph
    const jsonLd = buildJsonLdGraph({
      settings: siteSettings,
      canonicalUrl,
      pageTitle: title,
      description,
      pageType: articleMeta ? 'WebPage' : pageConfig?.jsonLdType || pageType,
      directAnswer: overrideDirectAnswer || pageConfig?.directAnswer,
      entitySummary: overrideEntitySummary || pageConfig?.entitySummary,
      faqText: overrideFaqText || pageConfig?.faqText,
      breadcrumbs,
      article: articleMeta,
    });
    upsertJsonLd('cms-jsonld-graph', jsonLd);
  }, [route, siteSettings, pageSeoMap, caseStudies, blogPosts]);

  return null;
}
