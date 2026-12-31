import { useMemo, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { WEB_BUILDS } from '@/src/lib/resume-data';
import {
  deletePortfolioItem,
  savePortfolioItem,
} from '@/src/lib/cms-store';
import {
  type PortfolioCategoryValue,
  type PortfolioCmsRecord,
  safeHref,
  slugifyId,
} from '@/src/lib/seo-engine';
import { AdminSeoFields, type SeoFieldsValue } from '@/src/components/admin/AdminSeoFields';
import { AdminImageUpload } from '@/src/components/admin/AdminImageUpload';
import { cn } from '@/src/lib/utils';

interface AdminPortfolioTabProps {
  items: PortfolioCmsRecord[];
  cloudinaryConfigured: boolean;
  onReload: () => Promise<void>;
  onSyncSeo: () => Promise<void>;
  onNotify: (msg: string) => void;
}

interface MergedPortfolioRow extends PortfolioCmsRecord {
  existsInFirestore: boolean;
  source: 'builtin' | 'firestore' | 'override';
}

const inputCls =
  'w-full h-9 px-3 rounded-md border border-slate-300 focus:border-slate-900 focus:outline-none bg-white text-xs text-slate-900';
const areaCls =
  'w-full p-2.5 rounded-md border border-slate-300 focus:border-slate-900 focus:outline-none bg-white text-xs text-slate-900 resize-y';

interface FormState {
  existsInFirestore: boolean;
  idLocked: boolean;
  id: string;
  code: string;
  title: string;
  url: string;
  category: PortfolioCategoryValue;
  categoryLabel: string;
  scope: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  status: 'published' | 'draft';
  sortOrder: number;
  seo: SeoFieldsValue;
}

const EMPTY_FORM: FormState = {
  existsInFirestore: false,
  idLocked: false,
  id: '',
  code: 'WEB-07',
  title: '',
  url: '',
  category: 'commerce-brand',
  categoryLabel: 'Commerce / Brand',
  scope: '',
  description: '',
  imageUrl: '',
  imageAlt: '',
  status: 'published',
  sortOrder: 10,
  seo: {
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    directAnswer: '',
    entityNames: '',
    canonicalUrl: '',
    robotsIndex: true,
  },
};

export function AdminPortfolioTab({
  items,
  cloudinaryConfigured,
  onReload,
  onSyncSeo,
  onNotify,
}: AdminPortfolioTabProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const mergedRows = useMemo<MergedPortfolioRow[]>(() => {
    const map = new Map<string, MergedPortfolioRow>();
    const builtinIds = new Set<string>();

    WEB_BUILDS.forEach((b, idx) => {
      const id = slugifyId(b.id);
      builtinIds.add(id);
      map.set(id, {
        id,
        code: b.code,
        title: b.title,
        url: b.url,
        category: b.category,
        categoryLabel: b.categoryLabel,
        scope: b.scope,
        description: b.description,
        status: 'published',
        sortOrder: idx + 1,
        robotsIndex: true,
        existsInFirestore: false,
        source: 'builtin',
      });
    });

    for (const rec of items) {
      const id = slugifyId(rec.id);
      map.set(id, {
        ...rec,
        id,
        existsInFirestore: true,
        source: builtinIds.has(id) ? 'override' : 'firestore',
      });
    }

    return Array.from(map.values()).sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
  }, [items]);

  const openEdit = (item: MergedPortfolioRow) => {
    setErr(null);
    setForm({
      existsInFirestore: item.existsInFirestore,
      idLocked: true,
      id: item.id,
      code: item.code,
      title: item.title,
      url: item.url || '',
      category: item.category,
      categoryLabel: item.categoryLabel,
      scope: item.scope || '',
      description: item.description,
      imageUrl: item.imageUrl || '',
      imageAlt: item.imageAlt || '',
      status: item.status,
      sortOrder: item.sortOrder ?? 10,
      seo: {
        seoTitle: item.seoTitle || '',
        seoDescription: item.seoDescription || '',
        seoKeywords: item.seoKeywords || '',
        directAnswer: item.directAnswer || '',
        entityNames: item.entityNames || '',
        canonicalUrl: item.canonicalUrl || '',
        robotsIndex: item.robotsIndex !== false,
      },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.title.trim() || !form.description.trim()) {
      setErr('Title and description are required.');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      const id = await savePortfolioItem(
        {
          id: form.idLocked ? form.id : slugifyId(form.id || form.title),
          code: form.code,
          title: form.title,
          url: form.url,
          category: form.category,
          categoryLabel: form.categoryLabel,
          scope: form.scope,
          description: form.description,
          imageUrl: form.imageUrl,
          imageAlt: form.imageAlt,
          status: form.status,
          sortOrder: Number(form.sortOrder) || 0,
          seoTitle: form.seo.seoTitle,
          seoDescription: form.seo.seoDescription,
          seoKeywords: form.seo.seoKeywords,
          directAnswer: form.seo.directAnswer,
          entityNames: form.seo.entityNames,
          canonicalUrl: form.seo.canonicalUrl,
          robotsIndex: form.seo.robotsIndex,
        },
        form.existsInFirestore,
      );
      setForm(null);
      await onReload();
      await onSyncSeo();
      onNotify(`Saved portfolio build: ${id} and refreshed SEO cache.`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: MergedPortfolioRow) => {
    if (!item.existsInFirestore) return;
    setSaving(true);
    setErr(null);
    try {
      await deletePortfolioItem(item.id);
      await onReload();
      await onSyncSeo();
      onNotify(
        item.source === 'override'
          ? `Reverted ${item.title} back to built-in default.`
          : `Deleted portfolio item: ${item.title}`,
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
            Portfolio Builds ({mergedRows.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            All existing site builds appear immediately below. Editing a built-in item creates a live database override.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setErr(null);
            setForm({
              ...EMPTY_FORM,
              code: `WEB-${String(mergedRows.length + 1).padStart(2, '0')}`,
              sortOrder: mergedRows.length + 1,
            });
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New Build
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
                {form.idLocked ? `Edit Build: ${form.id}` : 'Create Portfolio Build'}
              </h3>
              {form.idLocked && !form.existsInFirestore && (
                <p className="text-[11px] text-slate-500">
                  Saving will store a live database override for this built-in build.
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
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">ID / Slug</span>
              <input
                type="text"
                disabled={form.idLocked}
                value={form.id}
                onChange={(e) => setForm((p) => (p ? { ...p, id: e.target.value } : p))}
                placeholder="auto-from-title"
                className={cn(inputCls, form.idLocked && 'bg-slate-50 text-slate-500')}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Code</span>
              <input
                type="text"
                maxLength={24}
                value={form.code}
                onChange={(e) => setForm((p) => (p ? { ...p, code: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Status</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) =>
                    p ? { ...p, status: e.target.value as 'published' | 'draft' } : p,
                  )
                }
                className={inputCls}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Sort Order</span>
              <input
                type="number"
                min={0}
                max={10000}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((p) => (p ? { ...p, sortOrder: Number(e.target.value) } : p))
                }
                className={inputCls}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Title *</span>
              <input
                required
                maxLength={180}
                value={form.title}
                onChange={(e) => setForm((p) => (p ? { ...p, title: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Live URL</span>
              <input
                type="url"
                maxLength={500}
                value={form.url}
                onChange={(e) => setForm((p) => (p ? { ...p, url: e.target.value } : p))}
                placeholder="https://..."
                className={inputCls}
              />
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Category</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) =>
                    p
                      ? { ...p, category: e.target.value as PortfolioCategoryValue }
                      : p,
                  )
                }
                className={inputCls}
              >
                <option value="erp-saas">B2B / SaaS / ERP</option>
                <option value="commerce-brand">Commerce / Brand</option>
                <option value="institutional">Institutional</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Category Label</span>
              <input
                required
                maxLength={80}
                value={form.categoryLabel}
                onChange={(e) =>
                  setForm((p) => (p ? { ...p, categoryLabel: e.target.value } : p))
                }
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Scope</span>
              <input
                maxLength={200}
                value={form.scope}
                onChange={(e) => setForm((p) => (p ? { ...p, scope: e.target.value } : p))}
                placeholder="Full-stack Next.js + SEO"
                className={inputCls}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Description *</span>
            <textarea
              required
              rows={3}
              maxLength={2000}
              value={form.description}
              onChange={(e) =>
                setForm((p) => (p ? { ...p, description: e.target.value } : p))
              }
              className={areaCls}
            />
          </label>

          <AdminImageUpload
            label="Cover Image (Direct Cloudinary Upload)"
            folder="portfolio"
            value={form.imageUrl}
            onChange={(url) => setForm((p) => (p ? { ...p, imageUrl: url } : p))}
            cloudinaryConfigured={cloudinaryConfigured}
          />

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Image Alt Text</span>
            <input
              maxLength={300}
              value={form.imageAlt}
              onChange={(e) =>
                setForm((p) => (p ? { ...p, imageAlt: e.target.value } : p))
              }
              placeholder="Descriptive text for search engines and accessibility"
              className={inputCls}
            />
          </label>

          <AdminSeoFields
            value={form.seo}
            showFaq={false}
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
              {saving ? 'Saving...' : 'Save Build'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-lg border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left border-collapse text-xs min-w-[740px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Build</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Source</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Index</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {mergedRows.map((item) => {
              const liveHref = safeHref(item.url);
              return (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3 font-mono text-[11px] font-semibold text-slate-700">{item.code}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {safeHref(item.imageUrl) && (
                        <img
                          src={safeHref(item.imageUrl)}
                          alt={item.imageAlt || item.title}
                          className="w-10 h-7 rounded border border-slate-200 object-cover shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                          <span>{item.title}</span>
                          {liveHref && (
                            <a
                              href={liveHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-slate-400 hover:text-slate-700"
                              aria-label={`Open ${item.title}`}
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <div className="font-mono text-[10.5px] text-slate-500">{item.id}</div>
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
                  <td className="px-4 py-3 font-mono text-[10.5px] uppercase text-slate-700">{item.status}</td>
                  <td className="px-4 py-3 font-mono text-[10.5px] text-slate-600">
                    {item.robotsIndex ? 'INDEX' : 'NOINDEX'}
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
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
