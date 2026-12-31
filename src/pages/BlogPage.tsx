import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { type BlogCategory } from '@/src/lib/site-content';
import { useCms } from '@/src/lib/cms-context';
import { MediaFrame } from '@/src/components/MediaFrame';
import { cn } from '@/src/lib/utils';

interface BlogPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES: { value: BlogCategory; label: string }[] = [
  { value: 'all', label: 'All Entries' },
  { value: 'seo-ai', label: 'SEO & AI Search' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'growth', label: 'Growth Systems' },
  { value: 'newsroom', label: 'Newsroom' },
];

export function BlogPage({ onNavigate }: BlogPageProps) {
  const { blogPosts } = useCms();
  const [category, setCategory] = useState<BlogCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogPosts.filter((post) => {
      const catOk = category === 'all' || post.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return `${post.title} ${post.excerpt} ${post.categoryLabel}`.toLowerCase().includes(q);
    });
  }, [blogPosts, category, query]);

  const [featured, ...rest] = filtered;

  return (
    <div className="space-y-8 dwg-reveal">
      {/* Page Title Block */}
      <section className="dwg-frame bg-white p-6 md:p-8 space-y-3">
        <div className="font-mono text-[11px] text-[#525252]">
          SHEET BLG-00 · {blogPosts.length} ARTICLES &amp; RELEASE UPDATES
        </div>
        <h1 className="text-[clamp(1.85rem,3.2vw,2.6rem)] font-semibold tracking-tight leading-[1.08] text-[#111111] text-balance">
          Blog &amp; Newsroom
        </h1>
        <p className="text-sm text-[#404040] leading-relaxed max-w-2xl">
          Field notes on technical SEO, generative search visibility, ERP engineering, automation workflows, and project launch logs.
        </p>
      </section>

      {/* Filter Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border border-[#111111] bg-[#fafafa] p-3">
        <div role="group" aria-label="Filter articles by topic" className="flex flex-wrap items-center gap-1">
          {CATEGORIES.map((opt) => {
            const active = category === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(opt.value)}
                className={cn(
                  'px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer',
                  active
                    ? 'bg-[#111111] text-white border-[#111111]'
                    : 'bg-white text-[#404040] border-[#d4d4d4] hover:border-[#111111] hover:text-[#111111]',
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <label className="relative flex items-center w-full md:w-64">
          <span className="sr-only">Search articles</span>
          <Search className="w-3.5 h-3.5 text-[#666666] absolute left-3 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts..."
            className="w-full h-8 pl-8 pr-3 bg-white border border-[#d4d4d4] focus:border-[#111111] focus:outline-none text-xs text-[#111111] placeholder:text-[#737373]"
          />
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#d4d4d4] bg-white p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[#111111]">No matching posts</p>
          <p className="text-xs text-[#666666]">Try clearing your search query or switching topics.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all');
              setQuery('');
            }}
            className="mt-2 px-3 py-1.5 text-xs font-medium border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <>
          {/* Featured Article */}
          {featured && (
            <article className="group dwg-frame bg-white grid grid-cols-1 lg:grid-cols-[1.1fr_1fr] items-stretch">
              <a
                href={`/blog/${featured.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/blog/${featured.slug}`);
                }}
                className="p-5 border-b lg:border-b-0 lg:border-r border-[#111111] bg-[#fafafa] flex items-center"
              >
                <MediaFrame media={featured.media} aspectClass="aspect-[16/10]" className="w-full" />
              </a>

              <div className="p-6 md:p-7 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#525252]">
                    <span className="font-semibold text-[#111111]">{featured.code}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featured.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featured.publishedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span>{featured.readTime}</span>
                  </div>
                  <h2 className="text-2xl font-semibold tracking-tight leading-snug text-[#111111] text-balance">
                    <a
                      href={`/blog/${featured.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/blog/${featured.slug}`);
                      }}
                      className="hover:underline underline-offset-4"
                    >
                      {featured.title}
                    </a>
                  </h2>
                  <p className="text-sm text-[#404040] leading-relaxed">{featured.excerpt}</p>
                </div>

                <div>
                  <a
                    href={`/blog/${featured.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(`/blog/${featured.slug}`);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#111111] text-white hover:bg-[#262626] transition-colors"
                  >
                    Read Article
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </article>
          )}

          {/* Post Grid */}
          {rest.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#111111] bg-white">
              {rest.map((post) => (
                <article
                  key={post.slug}
                  className="group border-r border-b border-[#111111] p-5 flex flex-col justify-between gap-4 hover:bg-[#fafafa] transition-colors"
                >
                  <div className="space-y-3.5">
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/blog/${post.slug}`);
                      }}
                      className="block"
                    >
                      <MediaFrame media={post.media} aspectClass="aspect-[16/9]" />
                    </a>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10.5px] text-[#525252]">
                        <span className="font-semibold text-[#111111]">{post.code}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.publishedDate}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="text-lg font-semibold tracking-tight text-[#111111] leading-snug">
                        <a
                          href={`/blog/${post.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            onNavigate(`/blog/${post.slug}`);
                          }}
                          className="hover:underline underline-offset-4"
                        >
                          {post.title}
                        </a>
                      </h3>
                      <p className="text-sm text-[#404040] leading-relaxed">{post.excerpt}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#e5e5e5]">
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/blog/${post.slug}`);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] underline underline-offset-4 hover:text-[#525252]"
                    >
                      Read Entry
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
