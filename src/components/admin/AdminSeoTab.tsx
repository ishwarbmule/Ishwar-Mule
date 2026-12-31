import { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw, Save, Send } from 'lucide-react';
import {
  pingIndexNow,
  recordIndexingLog,
  savePageSeo,
  saveSiteSettings,
} from '@/src/lib/cms-store';
import {
  type ChangeFreq,
  type IndexingLogRecord,
  isValidClarityId,
  isValidGa4Id,
  isValidGtmId,
  isValidIndexNowKey,
  normalizeSiteUrl,
  PAGE_SEO_DEFAULTS,
  type PageSeoRecord,
  type SiteSettingsRecord,
} from '@/src/lib/seo-engine';
import { useCms } from '@/src/lib/cms-context';
import { AdminImageUpload } from '@/src/components/admin/AdminImageUpload';
import { cn } from '@/src/lib/utils';

interface AdminSeoTabProps {
  logs: IndexingLogRecord[];
  cloudinaryConfigured: boolean;
  onReloadLogs: () => Promise<void>;
  onSyncSeo: () => Promise<{ urlCount?: number; message?: string }>;
  onNotify: (msg: string) => void;
}

const inputCls =
  'w-full h-9 px-3 rounded-md border border-slate-300 focus:border-slate-900 focus:outline-none bg-white text-xs text-slate-900';
const areaCls =
  'w-full p-2.5 rounded-md border border-slate-300 focus:border-slate-900 focus:outline-none bg-white text-xs text-slate-900 resize-y';

export function AdminSeoTab({
  logs,
  cloudinaryConfigured,
  onReloadLogs,
  onSyncSeo,
  onNotify,
}: AdminSeoTabProps) {
  const { siteSettings, pageSeoMap, reloadCms, getIdToken, user } = useCms();

  const [settingsForm, setSettingsForm] = useState<SiteSettingsRecord>(siteSettings);
  const [selectedPageKey, setSelectedPageKey] = useState<string>('home');
  const [pageForm, setPageForm] = useState<PageSeoRecord>(
    pageSeoMap.home || PAGE_SEO_DEFAULTS[0],
  );
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [previewKind, setPreviewKind] = useState<'robots' | 'sitemap' | 'llms'>('sitemap');
  const [previewBody, setPreviewBody] = useState<string>('Click Refresh Preview to load live server output.');

  useEffect(() => {
    setSettingsForm(siteSettings);
  }, [siteSettings]);

  useEffect(() => {
    const def = PAGE_SEO_DEFAULTS.find((p) => p.pageKey === selectedPageKey) || PAGE_SEO_DEFAULTS[0];
    setPageForm(pageSeoMap[selectedPageKey] || def);
  }, [selectedPageKey, pageSeoMap]);

  const loadPreview = async (kind: 'robots' | 'sitemap' | 'llms') => {
    setPreviewKind(kind);
    const url = kind === 'robots' ? '/robots.txt' : kind === 'sitemap' ? '/sitemap.xml' : '/llms.txt';
    try {
      const res = await fetch(`${url}?t=${Date.now()}`);
      const text = await res.text();
      setPreviewBody(text);
    } catch {
      setPreviewBody(`Could not fetch ${url}`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    if (settingsForm.ga4MeasurementId && !isValidGa4Id(settingsForm.ga4MeasurementId)) {
      setErr('GA4 Measurement ID must match G-XXXXXXXXXX.');
      return;
    }
    if (settingsForm.gtmContainerId && !isValidGtmId(settingsForm.gtmContainerId)) {
      setErr('GTM Container ID must match GTM-XXXXXXX.');
      return;
    }
    if (settingsForm.clarityProjectId && !isValidClarityId(settingsForm.clarityProjectId)) {
      setErr('Microsoft Clarity Project ID must be 8 to 16 alphanumeric characters.');
      return;
    }
    if (settingsForm.indexNowKey && !isValidIndexNowKey(settingsForm.indexNowKey)) {
      setErr('IndexNow Key must be 8 to 128 letters, numbers, or hyphens.');
      return;
    }

    setSaving(true);
    try {
      await saveSiteSettings({
        ...settingsForm,
        siteUrl: normalizeSiteUrl(settingsForm.siteUrl),
      });
      await reloadCms();
      const sync = await onSyncSeo();
      if (user) {
        await recordIndexingLog({
          action: 'sitemap_refresh',
          urlCount: sync.urlCount || 0,
          target: 'robots.txt / sitemap.xml / llms.txt',
          status: 'ok',
          detail: 'Updated global SEO, verification codes, and AI crawler settings.',
          createdBy: user.uid,
        });
        await onReloadLogs();
      }
      await loadPreview(previewKind);
      onNotify('Saved global visibility settings and rebuilt robots.txt / sitemap.xml.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePageSeo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErr(null);
    try {
      await savePageSeo(pageForm);
      await reloadCms();
      const sync = await onSyncSeo();
      if (user) {
        await recordIndexingLog({
          action: 'sitemap_refresh',
          urlCount: sync.urlCount || 0,
          target: pageForm.path,
          status: 'ok',
          detail: `Updated SEO/AEO/GEO/GSO/AIO settings for ${pageForm.label}.`,
          createdBy: user.uid,
        });
        await onReloadLogs();
      }
      await loadPreview('sitemap');
      onNotify(`Saved SEO configuration for ${pageForm.label}.`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Failed to save page SEO.');
    } finally {
      setSaving(false);
    }
  };

  const handleRebuildSitemap = async () => {
    setSaving(true);
    setErr(null);
    try {
      const sync = await onSyncSeo();
      await loadPreview(previewKind);
      if (user) {
        await recordIndexingLog({
          action: 'sitemap_refresh',
          urlCount: sync.urlCount || 0,
          target: 'sitemap.xml',
          status: 'ok',
          detail: sync.message || 'Manual sitemap rebuild completed.',
          createdBy: user.uid,
        });
        await onReloadLogs();
      }
      onNotify(sync.message || 'Sitemap rebuilt.');
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Refresh failed.');
    } finally {
      setSaving(false);
    }
  };

  const handlePingIndexNow = async () => {
    setSaving(true);
    setErr(null);
    try {
      const token = await getIdToken();
      if (!token) throw new Error('Sign in required.');
      const res = await pingIndexNow(token, []);
      if (user) {
        await recordIndexingLog({
          action: 'indexnow_ping',
          urlCount: res.submitted || 0,
          target: 'api.indexnow.org',
          status: res.ok ? 'ok' : 'warning',
          detail: res.message || `HTTP ${res.status}`,
          createdBy: user.uid,
        });
        await onReloadLogs();
      }
      onNotify(res.message || 'IndexNow ping sent.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'IndexNow ping failed.';
      setErr(msg);
      if (user) {
        await recordIndexingLog({
          action: 'indexnow_ping',
          urlCount: 0,
          target: 'api.indexnow.org',
          status: 'error',
          detail: msg,
          createdBy: user.uid,
        });
        await onReloadLogs();
      }
    } finally {
      setSaving(false);
    }
  };

  const siteUrl = normalizeSiteUrl(settingsForm.siteUrl);

  return (
    <div className="space-y-6">
      {err && (
        <div role="alert" className="border border-[#991b1b] bg-[#fef2f2] px-4 py-2.5 text-xs text-[#991b1b]">
          {err}
        </div>
      )}

      {/* Global Search Consoles, Analytics & AI Crawlers */}
      <form onSubmit={handleSaveSettings} className="border border-[#111111] bg-white p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] pb-2.5">
          <div>
            <h2 className="font-mono text-xs font-semibold text-[#111111]">
              01. EXTERNAL VISIBILITY, WEBMASTER VERIFICATION &amp; ANALYTICS
            </h2>
            <p className="text-[11px] text-[#525252]">
              Injects verification meta tags, validated analytics tags, and drives dynamic robots.txt and llms.txt.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#111111] text-white text-xs font-medium hover:bg-[#262626] cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            Save Global Settings
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">CANONICAL SITE URL</span>
            <input
              type="url"
              required
              value={settingsForm.siteUrl}
              onChange={(e) => setSettingsForm((p) => ({ ...p, siteUrl: e.target.value }))}
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">SITE NAME</span>
            <input
              required
              maxLength={140}
              value={settingsForm.siteName}
              onChange={(e) => setSettingsForm((p) => ({ ...p, siteName: e.target.value }))}
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">ORGANIZATION SCHEMA NAME</span>
            <input
              maxLength={140}
              value={settingsForm.organizationSchemaName || ''}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, organizationSchemaName: e.target.value }))
              }
              className={inputCls}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">GOOGLE SEARCH CONSOLE TOKEN</span>
            <input
              maxLength={200}
              value={settingsForm.googleSiteVerification || ''}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, googleSiteVerification: e.target.value }))
              }
              placeholder="content value only"
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">BING WEBMASTER (MSVALIDATE.01)</span>
            <input
              maxLength={200}
              value={settingsForm.bingSiteVerification || ''}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, bingSiteVerification: e.target.value }))
              }
              placeholder="content value only"
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">YANDEX VERIFICATION TOKEN</span>
            <input
              maxLength={200}
              value={settingsForm.yandexSiteVerification || ''}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, yandexSiteVerification: e.target.value }))
              }
              placeholder="content value only"
              className={inputCls}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">GA4 MEASUREMENT ID</span>
            <input
              maxLength={40}
              value={settingsForm.ga4MeasurementId || ''}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, ga4MeasurementId: e.target.value }))
              }
              placeholder="G-XXXXXXXXXX"
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">GTM CONTAINER ID</span>
            <input
              maxLength={40}
              value={settingsForm.gtmContainerId || ''}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, gtmContainerId: e.target.value }))
              }
              placeholder="GTM-XXXXXXX"
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">MICROSOFT CLARITY ID</span>
            <input
              maxLength={40}
              value={settingsForm.clarityProjectId || ''}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, clarityProjectId: e.target.value }))
              }
              placeholder="8 to 16 chars"
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">INDEXNOW KEY (BING/YANDEX)</span>
            <input
              maxLength={128}
              value={settingsForm.indexNowKey || ''}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, indexNowKey: e.target.value }))
              }
              placeholder="letters-numbers-hyphens"
              className={inputCls}
            />
          </label>
        </div>

        <AdminImageUpload
          label="Default Social Share / OG Image (Cloudinary)"
          folder="seo-og"
          value={settingsForm.defaultOgImage || ''}
          onChange={(url) => setSettingsForm((p) => ({ ...p, defaultOgImage: url }))}
          cloudinaryConfigured={cloudinaryConfigured}
          helperText="Recommended 1200x630 PNG or WebP for LinkedIn, X, and WhatsApp previews."
        />

        <label className="flex items-center gap-2 text-xs text-[#111111] cursor-pointer">
          <input
            type="checkbox"
            checked={settingsForm.allowAiCrawlers}
            onChange={(e) =>
              setSettingsForm((p) => ({ ...p, allowAiCrawlers: e.target.checked }))
            }
            className="w-4 h-4 accent-[#111111]"
          />
          <span>
            Allow AI search crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended) in robots.txt
          </span>
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">LLMS.TXT EXECUTIVE SUMMARY (AIO / GEO)</span>
            <textarea
              rows={3}
              maxLength={3000}
              value={settingsForm.llmsSummary || ''}
              onChange={(e) => setSettingsForm((p) => ({ ...p, llmsSummary: e.target.value }))}
              className={areaCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">CUSTOM ROBOTS.TXT RULES</span>
            <textarea
              rows={3}
              maxLength={2000}
              value={settingsForm.robotsExtra || ''}
              onChange={(e) => setSettingsForm((p) => ({ ...p, robotsExtra: e.target.value }))}
              placeholder="Disallow: /private-drafts"
              className={`${areaCls} font-mono`}
            />
          </label>
        </div>

        <div className="border-t border-[#e5e5e5] pt-3 flex flex-wrap items-center gap-4 text-[11px] font-mono">
          <a
            href="https://search.google.com/search-console"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#111111] hover:underline"
          >
            Google Search Console
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://www.bing.com/webmasters"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#111111] hover:underline"
          >
            Bing Webmaster Tools
            <ExternalLink className="w-3 h-3" />
          </a>
          <a
            href="https://analytics.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#111111] hover:underline"
          >
            Google Analytics 4
            <ExternalLink className="w-3 h-3" />
          </a>
          <span className="text-[#666666]">Sitemap URL: {siteUrl}/sitemap.xml</span>
        </div>
      </form>

      {/* Per-Page SEO / AEO / GEO / GSO / AIO Matrix */}
      <form onSubmit={handleSavePageSeo} className="border border-[#111111] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111111] pb-2.5">
          <h2 className="font-mono text-xs font-semibold text-[#111111]">
            02. PER-PAGE SEO, AEO, GEO, GSO &amp; AIO EDITOR
          </h2>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-[#111111] text-white text-xs font-medium hover:bg-[#262626] cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            Save Page Config
          </button>
        </div>

        <div className="flex flex-wrap gap-1">
          {PAGE_SEO_DEFAULTS.map((p) => {
            const active = selectedPageKey === p.pageKey;
            return (
              <button
                key={p.pageKey}
                type="button"
                onClick={() => setSelectedPageKey(p.pageKey)}
                className={cn(
                  'px-3 py-1.5 border text-xs font-medium cursor-pointer',
                  active
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-[#fafafa] text-[#404040] border-[#d4d4d4] hover:border-[#111111]',
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <label className="block space-y-1 md:col-span-2">
            <span className="font-mono text-[10px] text-[#525252]">TITLE TAG ({pageForm.path})</span>
            <input
              maxLength={140}
              value={pageForm.title || ''}
              onChange={(e) => setPageForm((p) => ({ ...p, title: e.target.value }))}
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">PRIORITY</span>
            <input
              maxLength={10}
              value={pageForm.priority || '0.8'}
              onChange={(e) => setPageForm((p) => ({ ...p, priority: e.target.value }))}
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">CHANGEFREQ</span>
            <select
              value={pageForm.changeFreq}
              onChange={(e) =>
                setPageForm((p) => ({ ...p, changeFreq: e.target.value as ChangeFreq }))
              }
              className={inputCls}
            >
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
              <option value="monthly">monthly</option>
              <option value="yearly">yearly</option>
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="font-mono text-[10px] text-[#525252]">META DESCRIPTION</span>
          <textarea
            rows={2}
            maxLength={360}
            value={pageForm.description || ''}
            onChange={(e) => setPageForm((p) => ({ ...p, description: e.target.value }))}
            className={areaCls}
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">KEYWORDS</span>
            <input
              maxLength={600}
              value={pageForm.keywords || ''}
              onChange={(e) => setPageForm((p) => ({ ...p, keywords: e.target.value }))}
              className={inputCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">AI / GSO KEYWORDS</span>
            <input
              maxLength={600}
              value={pageForm.aiKeywords || ''}
              onChange={(e) => setPageForm((p) => ({ ...p, aiKeywords: e.target.value }))}
              className={inputCls}
            />
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">AEO / GEO DIRECT ANSWER</span>
            <textarea
              rows={3}
              maxLength={1500}
              value={pageForm.directAnswer || ''}
              onChange={(e) => setPageForm((p) => ({ ...p, directAnswer: e.target.value }))}
              className={areaCls}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">AIO ENTITY SUMMARY</span>
            <textarea
              rows={3}
              maxLength={1500}
              value={pageForm.entitySummary || ''}
              onChange={(e) => setPageForm((p) => ({ ...p, entitySummary: e.target.value }))}
              className={areaCls}
            />
          </label>
        </div>

        <AdminImageUpload
          label={`Page OG Image for ${pageForm.label} (Cloudinary)`}
          folder="seo-og"
          value={pageForm.ogImage || ''}
          onChange={(url) => setPageForm((p) => ({ ...p, ogImage: url }))}
          cloudinaryConfigured={cloudinaryConfigured}
          helperText="Optional override for this route. Leave blank to use the default site OG image."
        />

        <label className="block space-y-1">
          <span className="font-mono text-[10px] text-[#525252]">
            PAGE FAQ PAIRS FOR FAQPAGE JSON-LD (Q: ... / A: ...)
          </span>
          <textarea
            rows={3}
            maxLength={5000}
            value={pageForm.faqText || ''}
            onChange={(e) => setPageForm((p) => ({ ...p, faqText: e.target.value }))}
            className={areaCls}
          />
        </label>

        <div className="flex flex-wrap items-center gap-6">
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={pageForm.robotsIndex}
              onChange={(e) => setPageForm((p) => ({ ...p, robotsIndex: e.target.checked }))}
              className="w-4 h-4 accent-[#111111]"
            />
            <span>robots: index (include in sitemap.xml)</span>
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={pageForm.robotsFollow}
              onChange={(e) => setPageForm((p) => ({ ...p, robotsFollow: e.target.checked }))}
              className="w-4 h-4 accent-[#111111]"
            />
            <span>robots: follow</span>
          </label>
        </div>
      </form>

      {/* Live Output Inspector & IndexNow */}
      <section className="border border-[#111111] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#111111] pb-2.5">
          <h2 className="font-mono text-xs font-semibold text-[#111111]">
            03. LIVE ROBOTS.TXT, SITEMAP.XML, LLMS.TXT &amp; INDEXNOW
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleRebuildSitemap}
              className="inline-flex items-center gap-1.5 h-8 px-3 border border-[#111111] bg-white text-xs font-medium hover:bg-[#f4f4f5] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Rebuild Sitemap
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handlePingIndexNow}
              className="inline-flex items-center gap-1.5 h-8 px-3 bg-[#111111] text-white text-xs font-medium hover:bg-[#262626] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Ping IndexNow
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {(['sitemap', 'robots', 'llms'] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => void loadPreview(kind)}
              className={cn(
                'px-3 py-1.5 border font-mono text-[11px] cursor-pointer',
                previewKind === kind
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-[#fafafa] text-[#404040] border-[#d4d4d4] hover:border-[#111111]',
              )}
            >
              /{kind === 'sitemap' ? 'sitemap.xml' : kind === 'robots' ? 'robots.txt' : 'llms.txt'}
            </button>
          ))}
        </div>

        <pre className="p-3 border border-[#d4d4d4] bg-[#fafafa] text-[11px] font-mono text-[#262626] overflow-x-auto max-h-64 whitespace-pre-wrap">
          {previewBody}
        </pre>

        <div className="space-y-2 pt-2">
          <h3 className="font-mono text-[11px] font-semibold text-[#111111]">
            INDEXING &amp; REFRESH LOG ({logs.length})
          </h3>
          {logs.length === 0 ? (
            <p className="text-xs text-[#666666]">No indexing actions logged yet.</p>
          ) : (
            <div className="overflow-x-auto border border-[#d4d4d4]">
              <table className="w-full text-left border-collapse text-xs min-w-[560px]">
                <thead>
                  <tr className="border-b border-[#d4d4d4] bg-[#fafafa] font-mono text-[10px] text-[#525252]">
                    <th className="px-3 py-2">ACTION</th>
                    <th className="px-3 py-2">TARGET</th>
                    <th className="px-3 py-2">URLS</th>
                    <th className="px-3 py-2">STATUS</th>
                    <th className="px-3 py-2">DETAIL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e5e5]">
                  {logs.slice(0, 15).map((log) => (
                    <tr key={log.id}>
                      <td className="px-3 py-2 font-mono text-[10.5px]">{log.action}</td>
                      <td className="px-3 py-2 font-mono text-[10.5px]">{log.target}</td>
                      <td className="px-3 py-2 font-mono text-[10.5px] tabular">{log.urlCount}</td>
                      <td className="px-3 py-2 font-mono text-[10.5px] uppercase">{log.status}</td>
                      <td className="px-3 py-2 text-[#404040]">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
