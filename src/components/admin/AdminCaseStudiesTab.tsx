import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { CASE_STUDIES } from '@/src/lib/site-content';
import {
  deleteCaseStudy,
  saveCaseStudy,
} from '@/src/lib/cms-store';
import {
  type CaseStudyCmsRecord,
  safeHref,
  slugifyId,
} from '@/src/lib/seo-engine';
import { AdminSeoFields, type SeoFieldsValue } from '@/src/components/admin/AdminSeoFields';
import { AdminImageUpload } from '@/src/components/admin/AdminImageUpload';
import { cn } from '@/src/lib/utils';

interface AdminCaseStudiesTabProps {
  items: CaseStudyCmsRecord[];
  cloudinaryConfigured: boolean;
  onReload: () => Promise<void>;
  onSyncSeo: () => Promise<void>;
  onNotify: (msg: string) => void;
}

interface MergedCaseStudyRow extends CaseStudyCmsRecord {
  existsInFirestore: boolean;
  source: 'builtin' | 'firestore' | 'override';
  previewSrc?: string;
}

const inputCls =
  'w-full h-9 px-3 rounded-md border border-slate-300 focus:border-slate-900 focus:outline-none bg-white text-xs text-slate-900';
const areaCls =
  'w-full p-2.5 rounded-md border border-slate-300 focus:border-slate-900 focus:outline-none bg-white text-xs text-slate-900 resize-y';

interface FormState {
  existsInFirestore: boolean;
  slugLocked: boolean;
  slug: string;
  code: string;
  title: string;
  shortTitle: string;
  client: string;
  category: 'software' | 'web' | 'growth';
  categoryLabel: string;
  period: string;
  role: string;
  liveUrl: string;
  statusLabel: string;
  publishStatus: 'published' | 'draft';
  summary: string;
  challenge: string;
  approachText: string;
  deliverablesText: string;
  stackText: string;
  outcomesText: string;
  metricsText: string;
  imageUrl: string;
  imageAlt: string;
  featured: boolean;
  seo: SeoFieldsValue;
}

const EMPTY_FORM: FormState = {
  existsInFirestore: false,
  slugLocked: false,
  slug: '',
  code: 'CS-10',
  title: '',
  shortTitle: '',
  client: '',
  category: 'software',
  categoryLabel: 'Software & ERP',
  period: '2026',
  role: 'Architect & Lead Developer',
  liveUrl: '',
  statusLabel: 'Production',
  publishStatus: 'published',
  summary: '',
  challenge: '',
  approachText: '',
  deliverablesText: '',
  stackText: '',
  outcomesText: '',
  metricsText: '',
  imageUrl: '',
  imageAlt: '',
  featured: false,
  seo: {
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    directAnswer: '',
    entityNames: '',
    canonicalUrl: '',
    jsonLdType: 'CreativeWork',
    faqText: '',
    robotsIndex: true,
  },
};

function parseLines(raw: string): string[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseMetrics(raw: string) {
  return parseLines(raw)
    .map((line) => {
      const [label, value, note] = line.split('|').map((s) => (s || '').trim());
      if (!label || !value) return null;
      return { label, value, note: note || undefined };
    })
    .filter((m): m is { label: string; value: string; note: string | undefined } => Boolean(m));
}

export function AdminCaseStudiesTab({
  items,
  cloudinaryConfigured,
  onReload,
  onSyncSeo,
  onNotify,
}: AdminCaseStudiesTabProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const mergedRows = useMemo<MergedCaseStudyRow[]>(() => {
    const map = new Map<string, MergedCaseStudyRow>();
    const builtinSlugs = new Set<string>();

    for (const cs of CASE_STUDIES) {
      const slug = slugifyId(cs.slug);
      builtinSlugs.add(slug);
      map.set(slug, {
        slug,
        code: cs.code,
        title: cs.title,
        shortTitle: cs.shortTitle,
        client: cs.client,
        category: cs.category,
        categoryLabel: cs.categoryLabel,
        period: cs.period,
        role: cs.role,
        liveUrl: cs.liveUrl,
        statusLabel: cs.status,
        publishStatus: 'published',
        summary: cs.summary,
        challenge: cs.challenge,
        approach: cs.approach,
        deliverables: cs.deliverables,
        stack: cs.stack,
        outcomes: cs.outcomes,
        metrics: cs.metrics,
        imageAlt: cs.media.alt,
        featured: Boolean(cs.featured),
        jsonLdType: cs.category === 'software' ? 'SoftwareApplication' : 'CreativeWork',
        robotsIndex: true,
        existsInFirestore: false,
        source: 'builtin',
        previewSrc: cs.media.src,
      });
    }

    for (const rec of items) {
      const slug = slugifyId(rec.slug);
      const existing = map.get(slug);
      map.set(slug, {
        ...rec,
        slug,
        existsInFirestore: true,
        source: builtinSlugs.has(slug) ? 'override' : 'firestore',
        previewSrc: rec.imageUrl || existing?.previewSrc,
      });
    }

    return Array.from(map.values()).sort((a, b) => a.code.localeCompare(b.code));
  }, [items]);

  const openEdit = (item: MergedCaseStudyRow) => {
    setErr(null);
    setForm({
      existsInFirestore: item.existsInFirestore,
      slugLocked: true,
      slug: item.slug,
      code: item.code,
      title: item.title,
      shortTitle: item.shortTitle,
      client: item.client,
      category: item.category,
      categoryLabel: item.categoryLabel,
      period: item.period || '',
      role: item.role || '',
      liveUrl: item.liveUrl || '',
      statusLabel: item.statusLabel || 'Production',
      publishStatus: item.publishStatus,
      summary: item.summary,
      challenge: item.challenge || '',
      approachText: (item.approach || []).join('\n'),
      deliverablesText: (item.deliverables || []).join('\n'),
      stackText: (item.stack || []).join(', '),
      outcomesText: (item.outcomes || []).join('\n'),
      metricsText: (item.metrics || [])
        .map((m) => `${m.label} | ${m.value}${m.note ? ` | ${m.note}` : ''}`)
        .join('\n'),
      imageUrl: item.imageUrl || '',
      imageAlt: item.imageAlt || '',
      featured: Boolean(item.featured),
      seo: {
        seoTitle: item.seoTitle || '',
        seoDescription: item.seoDescription || '',
        seoKeywords: item.seoKeywords || '',
        directAnswer: item.directAnswer || '',
        entityNames: item.entityNames || '',
        canonicalUrl: item.canonicalUrl || '',
        jsonLdType: item.jsonLdType || 'CreativeWork',
        faqText: item.faqText || '',
        robotsIndex: item.robotsIndex !== false,
      },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.title.trim() || !form.client.trim() || !form.summary.trim()) {
      setErr('Title, client, and summary are required.');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      const slug = await saveCaseStudy(
        {
          slug: form.slugLocked ? form.slug : slugifyId(form.slug || form.title),
          code: form.code,
          title: form.title,
          shortTitle: form.shortTitle || form.title.slice(0, 60),
          client: form.client,
          category: form.category,
          categoryLabel: form.categoryLabel,
          period: form.period,
          role: form.role,
          liveUrl: form.liveUrl,
          statusLabel: form.statusLabel,
          publishStatus: form.publishStatus,
          summary: form.summary,
          challenge: form.challenge,
          approach: parseLines(form.approachText),
          deliverables: parseLines(form.deliverablesText),
          stack: form.stackText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          outcomes: parseLines(form.outcomesText),
          metrics: parseMetrics(form.metricsText),
          imageUrl: form.imageUrl,
          imageAlt: form.imageAlt,
          featured: form.featured,
          seoTitle: form.seo.seoTitle,
          seoDescription: form.seo.seoDescription,
          seoKeywords: form.seo.seoKeywords,
          directAnswer: form.seo.directAnswer,
          entityNames: form.seo.entityNames,
          canonicalUrl: form.seo.canonicalUrl,
          jsonLdType: (form.seo.jsonLdType as CaseStudyCmsRecord['jsonLdType']) || 'CreativeWork',
          faqText: form.seo.faqText,
          robotsIndex: form.seo.robotsIndex,
        },
        form.existsInFirestore,
      );
      setForm(null);
      await onReload();
      await onSyncSeo();
      onNotify(`Saved case study: ${slug} and rebuilt sitemap.xml.`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: MergedCaseStudyRow) => {
    if (!item.existsInFirestore) return;
    setSaving(true);
    setErr(null);
    try {
      await deleteCaseStudy(item.slug);
      await onReload();
      await onSyncSeo();
      onNotify(
        item.source === 'override'
          ? `Reverted ${item.shortTitle} back to built-in default.`
          : `Deleted case study: ${item.shortTitle} and rebuilt sitemap.xml.`,
      );
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-5 py-4 shadow-xs">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Case Studies ({mergedRows.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            All 9 existing case studies plus new database entries appear immediately. Changes update /case-studies and /sitemap.xml.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setErr(null);
            setForm({
              ...EMPTY_FORM,
              code: `CS-${String(mergedRows.length + 1).padStart(2, '0')}`,
            });
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New Case Study
        </button>
      </div>

      {err && !form && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {err}
        </div>
      )}

      {form && (
        <form onSubmit={handleSave} className="rounded-lg border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                {form.slugLocked ? `Edit Case Study: ${form.slug}` : 'Create Case Study'}
              </h3>
              {form.slugLocked && !form.existsInFirestore && (
                <p className="text-[11px] text-slate-500">
                  Saving creates a live database override for this built-in case study.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setForm(null)}
              className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <X className="w-4 h-4 text-slate-600" />
            </button>
          </div>

          {err && (
            <div role="alert" className="rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              {err}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Slug</span>
              <input
                disabled={form.slugLocked}
                value={form.slug}
                onChange={(e) => setForm((p) => (p ? { ...p, slug: e.target.value } : p))}
                placeholder="auto-from-title"
                className={cn(inputCls, form.slugLocked && 'bg-slate-50 text-slate-500')}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Code</span>
              <input
                value={form.code}
                maxLength={24}
                onChange={(e) => setForm((p) => (p ? { ...p, code: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Publish Status</span>
              <select
                value={form.publishStatus}
                onChange={(e) =>
                  setForm((p) =>
                    p ? { ...p, publishStatus: e.target.value as 'published' | 'draft' } : p,
                  )
                }
                className={inputCls}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Category</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) =>
                    p
                      ? { ...p, category: e.target.value as CaseStudyCmsRecord['category'] }
                      : p,
                  )
                }
                className={inputCls}
              >
                <option value="software">Software &amp; ERP</option>
                <option value="web">Web Build</option>
                <option value="growth">Growth &amp; AI</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Full Title *</span>
              <input
                required
                maxLength={200}
                value={form.title}
                onChange={(e) => setForm((p) => (p ? { ...p, title: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Short Title</span>
              <input
                maxLength={80}
                value={form.shortTitle}
                onChange={(e) => setForm((p) => (p ? { ...p, shortTitle: e.target.value } : p))}
                className={inputCls}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Client *</span>
              <input
                required
                maxLength={160}
                value={form.client}
                onChange={(e) => setForm((p) => (p ? { ...p, client: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Category Label</span>
              <input
                required
                maxLength={80}
                value={form.categoryLabel}
                onChange={(e) => setForm((p) => (p ? { ...p, categoryLabel: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Timeline</span>
              <input
                maxLength={80}
                value={form.period}
                onChange={(e) => setForm((p) => (p ? { ...p, period: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Display Status</span>
              <input
                maxLength={60}
                value={form.statusLabel}
                onChange={(e) => setForm((p) => (p ? { ...p, statusLabel: e.target.value } : p))}
                className={inputCls}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Role</span>
              <input
                maxLength={160}
                value={form.role}
                onChange={(e) => setForm((p) => (p ? { ...p, role: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Live URL</span>
              <input
                type="url"
                maxLength={500}
                value={form.liveUrl}
                onChange={(e) => setForm((p) => (p ? { ...p, liveUrl: e.target.value } : p))}
                className={inputCls}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Summary *</span>
            <textarea
              required
              rows={2}
              maxLength={1200}
              value={form.summary}
              onChange={(e) => setForm((p) => (p ? { ...p, summary: e.target.value } : p))}
              className={areaCls}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Challenge</span>
            <textarea
              rows={3}
              maxLength={4000}
              value={form.challenge}
              onChange={(e) => setForm((p) => (p ? { ...p, challenge: e.target.value } : p))}
              className={areaCls}
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Approach (One Per Line)</span>
              <textarea
                rows={4}
                value={form.approachText}
                onChange={(e) => setForm((p) => (p ? { ...p, approachText: e.target.value } : p))}
                className={areaCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Deliverables (One Per Line)</span>
              <textarea
                rows={4}
                value={form.deliverablesText}
                onChange={(e) =>
                  setForm((p) => (p ? { ...p, deliverablesText: e.target.value } : p))
                }
                className={areaCls}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Outcomes (One Per Line)</span>
              <textarea
                rows={3}
                value={form.outcomesText}
                onChange={(e) => setForm((p) => (p ? { ...p, outcomesText: e.target.value } : p))}
                className={areaCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">
                Metrics (Label | Value | Note Per Line)
              </span>
              <textarea
                rows={3}
                value={form.metricsText}
                onChange={(e) => setForm((p) => (p ? { ...p, metricsText: e.target.value } : p))}
                placeholder={'API Routes | 194 | Protected REST'}
                className={areaCls}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Stack (Comma Separated)</span>
              <input
                value={form.stackText}
                onChange={(e) => setForm((p) => (p ? { ...p, stackText: e.target.value } : p))}
                placeholder="Next.js, TypeScript, Prisma"
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Image Alt Text</span>
              <input
                maxLength={300}
                value={form.imageAlt}
                onChange={(e) => setForm((p) => (p ? { ...p, imageAlt: e.target.value } : p))}
                className={inputCls}
              />
            </label>
          </div>

          <AdminImageUpload
            label="Case Study Image (Direct Cloudinary Upload)"
            folder="case-studies"
            value={form.imageUrl}
            onChange={(url) => setForm((p) => (p ? { ...p, imageUrl: url } : p))}
            cloudinaryConfigured={cloudinaryConfigured}
          />

          <AdminSeoFields
            value={form.seo}
            jsonLdOptions={['CreativeWork', 'SoftwareApplication', 'Article']}
            onChange={(seo) => setForm((p) => (p ? { ...p, seo } : p))}
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setForm(null)}
              className="px-4 py-2 rounded-md border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Case Study'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-lg border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left border-collapse text-xs min-w-[760px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Case Study</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Schema</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {mergedRows.map((item) => (
              <tr key={item.slug} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-4 py-3 font-mono text-[11px] font-semibold text-slate-700">{item.code}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    {item.previewSrc && (item.previewSrc.startsWith('http') ? safeHref(item.previewSrc) : item.previewSrc) && (
                      <img
                        src={item.previewSrc}
                        alt={item.imageAlt || item.shortTitle}
                        className="w-10 h-7 rounded border border-slate-200 object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900">{item.shortTitle}</div>
                      <div className="font-mono text-[10.5px] text-slate-500">/case-studies/{item.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{item.categoryLabel}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded text-[10.5px] font-medium border',
                      item.source === 'builtin'
                        ? 'bg-slate-100 text-slate-600 border-slate-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    )}
                  >
                    {item.source === 'builtin' ? 'Built-in' : item.source === 'override' ? 'Live · Override' : 'Live · DB'}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono text-[10.5px] uppercase text-slate-700">{item.publishStatus}</td>
                <td className="px-4 py-3 font-mono text-[10.5px] text-slate-600">
                  {item.jsonLdType || 'CreativeWork'}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap space-x-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-700 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    Edit
                  </button>
                  {item.existsInFirestore && (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleDelete(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-rose-700 text-[11px] font-medium cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      {item.source === 'override' ? 'Revert' : 'Delete'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
