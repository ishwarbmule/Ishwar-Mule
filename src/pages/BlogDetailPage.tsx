import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PROFILE } from '@/src/lib/resume-data';
import { resolveMediaUrl } from '@/src/lib/media-resolver';
import { useCms } from '@/src/lib/cms-context';
import { parseFaqText } from '@/src/lib/seo-engine';
import { MediaFrame } from '@/src/components/MediaFrame';
import { BrandMark } from '@/src/components/BrandMark';

interface BlogDetailPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export function BlogDetailPage({ slug, onNavigate }: BlogDetailPageProps) {
  const { blogPosts } = useCms();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <section className="dwg-frame bg-white p-10 text-center space-y-4">
        <div className="font-mono text-xs text-[#666666]">404 · ARTICLE NOT FOUND</div>
        <h1 className="text-2xl font-semibold text-[#111111]">This article does not exist.</h1>
        <p className="text-sm text-[#525252]">Return to the Blog &amp; Newsroom index to browse published entries.</p>
        <a
          href="/blog"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/blog');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#111111] text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Blog &amp; Newsroom
        </a>
      </section>
    );
  }

  const related = blogPosts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const faqs = parseFaqText(post.faqText);

  return (
    <article className="space-y-8 dwg-reveal">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-[11px] text-[#525252]">
        <a
          href="/blog"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/blog');
          }}
          className="inline-flex items-center gap-1 text-[#111111] hover:underline underline-offset-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Blog &amp; Newsroom
        </a>
        <span aria-hidden="true">/</span>
        <span>{post.code}</span>
      </nav>

      {/* Article Header */}
      <header className="dwg-frame bg-white p-6 md:p-8 space-y-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#525252]">
          <span className="font-semibold text-[#111111]">{post.code}</span>
          <span aria-hidden="true">·</span>
          <span>{post.categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span>{post.publishedDate}</span>
          <span aria-hidden="true">·</span>
          <span>{post.readTime}</span>
        </div>

        <h1 className="text-[clamp(1.75rem,3.2vw,2.5rem)] font-semibold tracking-tight leading-[1.1] text-[#111111] text-balance max-w-4xl">
          {post.title}
        </h1>

        <p className="text-sm md:text-[15px] text-[#404040] leading-relaxed max-w-[68ch]">
          {post.excerpt}
        </p>
      </header>

      {/* Hero Visual */}
      <div className="group">
        <MediaFrame media={post.media} aspectClass="aspect-[16/9]" showCaption />
      </div>

      {/* Content + Side Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] border border-[#111111] bg-white">
        <div className="p-6 md:p-8 lg:border-r border-[#111111] space-y-7">
          {post.directAnswer && (
            <section className="p-4 border border-[#111111] bg-[#fafafa] space-y-1.5 max-w-[68ch]">
              <h2 className="font-mono text-[10.5px] font-semibold text-[#111111]">DIRECT ANSWER</h2>
              <p className="text-sm text-[#262626] leading-relaxed">{post.directAnswer}</p>
            </section>
          )}

          {post.sections.map((section, idx) => (
            <section key={section.heading} className="space-y-3 max-w-[68ch]">
              <h2 className="text-lg font-semibold tracking-tight text-[#111111]">
                0{idx + 1}. {section.heading}
              </h2>
              {section.paragraphs.map((para) => (
                <p key={para} className="text-sm md:text-[15px] text-[#333333] leading-[1.7]">
                  {para}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc pl-5 space-y-2 text-sm text-[#333333] leading-[1.65] marker:text-[#111111]">
                  {section.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {faqs.length > 0 && (
            <section className="space-y-3 pt-2 max-w-[68ch]">
              <h2 className="font-mono text-xs font-semibold text-[#111111]">FREQUENTLY ASKED QUESTIONS</h2>
              <div className="divide-y divide-[#d4d4d4] border border-[#d4d4d4]">
                {faqs.map((faq) => (
                  <details key={faq.question} className="p-4 bg-[#fafafa]">
                    <summary className="text-sm font-medium text-[#111111] cursor-pointer">
                      {faq.question}
                    </summary>
                    <p className="text-sm text-[#404040] leading-relaxed mt-2">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="bg-[#fafafa] divide-y divide-[#111111] border-t lg:border-t-0 border-[#111111]">
          <section className="p-5 space-y-3">
            <h2 className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
              KEY TAKEAWAYS
            </h2>
            <ul className="list-disc pl-4 space-y-2 text-xs text-[#404040] leading-relaxed marker:text-[#111111]">
              {post.keyTakeaways.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="p-5 space-y-3">
            <h2 className="font-mono text-[11px] font-semibold text-[#111111] border-b border-[#111111] pb-1.5">
              AUTHOR
            </h2>
            <div className="flex items-center gap-3 group">
              <div className="w-12 h-12 border border-[#111111] bg-white overflow-hidden shrink-0">
                {!avatarFailed ? (
                  <img
                    src={resolveMediaUrl(PROFILE.photoPath, { width: 240 })}
                    alt={PROFILE.fullName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-full h-full object-cover object-top media-gray-hover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <BrandMark size={36} variant="ink" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[#111111]">{PROFILE.fullName}</div>
                <div className="text-[11px] text-[#525252] leading-snug">
                  Digital Marketing Lead &amp; Product Builder
                </div>
              </div>
            </div>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/contact');
              }}
              className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#111111] underline underline-offset-4 hover:text-[#525252]"
            >
              Get in touch
              <ArrowRight className="w-3 h-3" />
            </a>
          </section>
        </aside>
      </div>

      {/* Related Entries */}
      <section className="space-y-4">
        <h2 className="font-mono text-xs font-semibold text-[#111111] border-b border-[#111111] pb-2">
          MORE FROM BLOG &amp; NEWSROOM
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 border-t border-l border-[#111111] bg-white">
          {related.map((item) => (
            <a
              key={item.slug}
              href={`/blog/${item.slug}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(`/blog/${item.slug}`);
              }}
              className="group border-r border-b border-[#111111] p-5 hover:bg-[#fafafa] transition-colors space-y-3"
            >
              <MediaFrame media={item.media} aspectClass="aspect-[16/9]" />
              <div className="font-mono text-[10.5px] text-[#525252]">
                {item.code} · {item.categoryLabel} · {item.publishedDate}
              </div>
              <div className="text-base font-semibold text-[#111111] leading-snug group-hover:underline underline-offset-4">
                {item.title}
              </div>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
