import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { BLOG_POSTS } from '@/src/lib/site-content';
import {
  deleteBlogPost,
  saveBlogPost,
} from '@/src/lib/cms-store';
import {
  type BlogCmsRecord,
  serializeBlogSectionsText,
  slugifyId,
} from '@/src/lib/seo-engine';
import { AdminSeoFields, type SeoFieldsValue } from '@/src/components/admin/AdminSeoFields';
import { AdminImageUpload } from '@/src/components/admin/AdminImageUpload';
import { cn } from '@/src/lib/utils';

interface AdminBlogsTabProps {
  items: BlogCmsRecord[];
  cloudinaryConfigured: boolean;
  onReload: () => Promise<void>;
  onSyncSeo: () => Promise<void>;
  onNotify: (msg: string) => void;
}

interface MergedBlogRow extends BlogCmsRecord {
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
  category: BlogCmsRecord['category'];
  categoryLabel: string;
  publishedDate: string;
  readTime: string;
  publishStatus: 'published' | 'draft';
  excerpt: string;
  imageUrl: string;
  imageAlt: string;
  keyTakeawaysText: string;
  sectionsText: string;
  featured: boolean;
  seo: SeoFieldsValue;
}

const EMPTY_FORM: FormState = {
  existsInFirestore: false,
  slugLocked: false,
  slug: '',
  code: 'BLG-06',
  title: '',
  category: 'seo-ai',
  categoryLabel: 'SEO & AI Search',
  publishedDate: new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }),
  readTime: '5 min read',
  publishStatus: 'published',
  excerpt: '',
  imageUrl: '',
  imageAlt: '',
  keyTakeawaysText: '',
  sectionsText: '## Key Point\n\nWrite your article paragraphs here.\n\n- Supporting bullet one\n- Supporting bullet two',
  featured: false,
  seo: {
    seoTitle: '',
    seoDescription: '',
    seoKeywords: '',
    directAnswer: '',
    entityNames: '',
    canonicalUrl: '',
    jsonLdType: 'BlogPosting',
    faqText: '',
    robotsIndex: true,
  },
};

export function AdminBlogsTab({
  items,
  cloudinaryConfigured,
  onReload,
  onSyncSeo,
  onNotify,
}: AdminBlogsTabProps) {
  const [form, setForm] = useState<FormState | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const mergedRows = useMemo<MergedBlogRow[]>(() => {
    const map = new Map<string, MergedBlogRow>();
    const builtinSlugs = new Set<string>();

    for (const post of BLOG_POSTS) {
      const slug = slugifyId(post.slug);
      builtinSlugs.add(slug);
      map.set(slug, {
        slug,
        code: post.code,
        title: post.title,
        category: post.category,
        categoryLabel: post.categoryLabel,
        publishedDate: post.publishedDate,
        readTime: post.readTime,
        publishStatus: 'published',
        excerpt: post.excerpt,
        imageAlt: post.media.alt,
        keyTakeaways: post.keyTakeaways,
        sectionsText: serializeBlogSectionsText(post.sections),
        featured: Boolean(post.featured),
        jsonLdType: 'BlogPosting',
        robotsIndex: true,
        existsInFirestore: false,
        source: 'builtin',
        previewSrc: post.media.src,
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

  const openEdit = (item: MergedBlogRow) => {
    setErr(null);
    setForm({
      existsInFirestore: item.existsInFirestore,
      slugLocked: true,
      slug: item.slug,
      code: item.code,
      title: item.title,
      category: item.category,
      categoryLabel: item.categoryLabel,
      publishedDate: item.publishedDate || '',
      readTime: item.readTime || '5 min read',
      publishStatus: item.publishStatus,
      excerpt: item.excerpt,
      imageUrl: item.imageUrl || '',
      imageAlt: item.imageAlt || '',
      keyTakeawaysText: (item.keyTakeaways || []).join('\n'),
      sectionsText: item.sectionsText || '',
      featured: Boolean(item.featured),
      seo: {
        seoTitle: item.seoTitle || '',
        seoDescription: item.seoDescription || '',
        seoKeywords: item.seoKeywords || '',
        directAnswer: item.directAnswer || '',
        entityNames: item.entityNames || '',
        canonicalUrl: item.canonicalUrl || '',
        jsonLdType: item.jsonLdType || 'BlogPosting',
        faqText: item.faqText || '',
        robotsIndex: item.robotsIndex !== false,
      },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!form.title.trim() || !form.excerpt.trim()) {
      setErr('Title and excerpt are required.');
      return;
    }
    setSaving(true);
    setErr(null);
    try {
      const slug = await saveBlogPost(
        {
          slug: form.slugLocked ? form.slug : slugifyId(form.slug || form.title),
          code: form.code,
          title: form.title,
          category: form.category,
          categoryLabel: form.categoryLabel,
          publishedDate: form.publishedDate,
          readTime: form.readTime,
          publishStatus: form.publishStatus,
          excerpt: form.excerpt,
          imageUrl: form.imageUrl,
          imageAlt: form.imageAlt,
          keyTakeaways: form.keyTakeawaysText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean),
          sectionsText: form.sectionsText,
          featured: form.featured,
          seoTitle: form.seo.seoTitle,
          seoDescription: form.seo.seoDescription,
          seoKeywords: form.seo.seoKeywords,
          directAnswer: form.seo.directAnswer,
          entityNames: form.seo.entityNames,
          canonicalUrl: form.seo.canonicalUrl,
          jsonLdType: (form.seo.jsonLdType as BlogCmsRecord['jsonLdType']) || 'BlogPosting',
          faqText: form.seo.faqText,
          robotsIndex: form.seo.robotsIndex,
        },
        form.existsInFirestore,
      );
      setForm(null);
      await onReload();
      await onSyncSeo();
      onNotify(`Saved article: ${slug} and rebuilt sitemap.xml.`);
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: MergedBlogRow) => {
    if (!item.existsInFirestore) return;
    setSaving(true);
    setErr(null);
    try {
      await deleteBlogPost(item.slug);
      await onReload();
      await onSyncSeo();
      onNotify(
        item.source === 'override'
          ? `Reverted ${item.title} back to built-in default.`
          : `Deleted article: ${item.title} and rebuilt sitemap.xml.`,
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
            Blog &amp; Newsroom ({mergedRows.length})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            All 5 existing articles plus new posts appear below. Use ## Heading for sections and - Item for bullet lists.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setErr(null);
            setForm({
              ...EMPTY_FORM,
              code: `BLG-${String(mergedRows.length + 1).padStart(2, '0')}`,
            });
          }}
          className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          New Article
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
                {form.slugLocked ? `Edit Article: ${form.slug}` : 'Create Article'}
              </h3>
              {form.slugLocked && !form.existsInFirestore && (
                <p className="text-[11px] text-slate-500">
                  Saving creates a live database override for this built-in article.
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
                    p ? { ...p, category: e.target.value as BlogCmsRecord['category'] } : p,
                  )
                }
                className={inputCls}
              >
                <option value="seo-ai">SEO &amp; AI Search</option>
                <option value="engineering">Engineering</option>
                <option value="growth">Growth Systems</option>
                <option value="newsroom">Newsroom</option>
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Title *</span>
            <input
              required
              maxLength={220}
              value={form.title}
              onChange={(e) => setForm((p) => (p ? { ...p, title: e.target.value } : p))}
              className={inputCls}
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Published Date</span>
              <input
                maxLength={40}
                value={form.publishedDate}
                onChange={(e) => setForm((p) => (p ? { ...p, publishedDate: e.target.value } : p))}
                className={inputCls}
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Read Time</span>
              <input
                maxLength={30}
                value={form.readTime}
                onChange={(e) => setForm((p) => (p ? { ...p, readTime: e.target.value } : p))}
                className={inputCls}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Excerpt *</span>
            <textarea
              required
              rows={2}
              maxLength={1000}
              value={form.excerpt}
              onChange={(e) => setForm((p) => (p ? { ...p, excerpt: e.target.value } : p))}
              className={areaCls}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">
              Key Takeaways (One Bullet Per Line)
            </span>
            <textarea
              rows={3}
              value={form.keyTakeawaysText}
              onChange={(e) =>
                setForm((p) => (p ? { ...p, keyTakeawaysText: e.target.value } : p))
              }
              className={areaCls}
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">
              Article Body (Markdown ## Headings And - Bullets)
            </span>
            <textarea
              rows={8}
              maxLength={16000}
              value={form.sectionsText}
              onChange={(e) => setForm((p) => (p ? { ...p, sectionsText: e.target.value } : p))}
              className={`${areaCls} font-mono`}
            />
          </label>

          <AdminImageUpload
            label="Cover Image (Direct Cloudinary Upload)"
            folder="blogs"
            value={form.imageUrl}
            onChange={(url) => setForm((p) => (p ? { ...p, imageUrl: url } : p))}
            cloudinaryConfigured={cloudinaryConfigured}
          />

          <label className="block space-y-1">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Image Alt Text</span>
            <input
              maxLength={300}
              value={form.imageAlt}
              onChange={(e) => setForm((p) => (p ? { ...p, imageAlt: e.target.value } : p))}
              className={inputCls}
            />
          </label>

          <AdminSeoFields
            value={form.seo}
            jsonLdOptions={['BlogPosting', 'Article', 'TechArticle', 'NewsArticle']}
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
              {saving ? 'Saving...' : 'Save Article'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-lg border border-slate-200 bg-white overflow-x-auto shadow-xs">
        <table className="w-full text-left border-collapse text-xs min-w-[760px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-medium uppercase tracking-wider text-slate-500">
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Article</th>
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
                    {item.previewSrc && (
                      <img
                        src={item.previewSrc}
                        alt={item.imageAlt || item.title}
                        className="w-10 h-7 rounded border border-slate-200 object-cover shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900">{item.title}</div>
                      <div className="font-mono text-[10.5px] text-slate-500">/blog/{item.slug}</div>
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
                  {item.jsonLdType || 'BlogPosting'}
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
