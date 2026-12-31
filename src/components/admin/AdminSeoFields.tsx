import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

export interface SeoFieldsValue {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  directAnswer: string;
  entityNames: string;
  canonicalUrl: string;
  jsonLdType?: string;
  faqText?: string;
  robotsIndex: boolean;
}

interface AdminSeoFieldsProps {
  value: SeoFieldsValue;
  onChange: (next: SeoFieldsValue) => void;
  jsonLdOptions?: string[];
  showFaq?: boolean;
  defaultOpen?: boolean;
}

const inputCls =
  'w-full h-9 px-2.5 border border-[#d4d4d4] focus:border-[#111111] focus:outline-none bg-white text-xs text-[#111111] placeholder:text-[#737373]';
const areaCls =
  'w-full p-2.5 border border-[#d4d4d4] focus:border-[#111111] focus:outline-none bg-white text-xs text-[#111111] placeholder:text-[#737373] resize-y';

export function AdminSeoFields({
  value,
  onChange,
  jsonLdOptions,
  showFaq = true,
  defaultOpen = false,
}: AdminSeoFieldsProps) {
  const [open, setOpen] = useState(defaultOpen);

  const patch = (partial: Partial<SeoFieldsValue>) => {
    onChange({ ...value, ...partial });
  };

  return (
    <div className="border border-[#111111] bg-[#fafafa]">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-[#f4f4f5]"
      >
        <span className="font-mono text-[11px] font-semibold text-[#111111]">
          SEO, AEO, GEO, GSO &amp; AIO CONTROLS
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-[#525252]" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#525252]" />
        )}
      </button>

      {open && (
        <div className="p-4 border-t border-[#111111] bg-white space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#525252]">SEO TITLE (MAX 120)</span>
              <input
                type="text"
                maxLength={120}
                value={value.seoTitle}
                onChange={(e) => patch({ seoTitle: e.target.value })}
                placeholder="Page title for search results"
                className={inputCls}
              />
            </label>

            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#525252]">CANONICAL URL (OPTIONAL)</span>
              <input
                type="url"
                maxLength={500}
                value={value.canonicalUrl}
                onChange={(e) => patch({ canonicalUrl: e.target.value })}
                placeholder="https://example.com/path"
                className={inputCls}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">META DESCRIPTION (MAX 320)</span>
            <textarea
              rows={2}
              maxLength={320}
              value={value.seoDescription}
              onChange={(e) => patch({ seoDescription: e.target.value })}
              placeholder="Direct summary for search snippets and social cards"
              className={areaCls}
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#525252]">SEO KEYWORDS (COMMA SEPARATED)</span>
              <input
                type="text"
                maxLength={500}
                value={value.seoKeywords}
                onChange={(e) => patch({ seoKeywords: e.target.value })}
                placeholder="custom ERP, GST billing, Next.js"
                className={inputCls}
              />
            </label>

            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#525252]">AIO / GSO ENTITY NAMES</span>
              <input
                type="text"
                maxLength={400}
                value={value.entityNames}
                onChange={(e) => patch({ entityNames: e.target.value })}
                placeholder="Domain Expansion, Ishwar B. Mule, DE-CPM"
                className={inputCls}
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="font-mono text-[10px] text-[#525252]">
              AEO / GEO DIRECT ANSWER (SHOWN TO ANSWER ENGINES &amp; CALLOUTS)
            </span>
            <textarea
              rows={2}
              maxLength={1200}
              value={value.directAnswer}
              onChange={(e) => patch({ directAnswer: e.target.value })}
              placeholder="Write a 1 to 2 sentence factual answer containing exact metrics and scope."
              className={areaCls}
            />
          </label>

          {showFaq && (
            <label className="block space-y-1">
              <span className="font-mono text-[10px] text-[#525252]">
                FAQ PAIRS FOR FAQPAGE JSON-LD (Q: ... / A: ... SEPARATED BY BLANK LINE)
              </span>
              <textarea
                rows={4}
                maxLength={4000}
                value={value.faqText || ''}
                onChange={(e) => patch({ faqText: e.target.value })}
                placeholder={'Q: How long did migration take?\nA: Zero-downtime migration completed in staged verification passes.'}
                className={areaCls}
              />
            </label>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {jsonLdOptions && jsonLdOptions.length > 0 && (
              <label className="block space-y-1">
                <span className="font-mono text-[10px] text-[#525252]">JSON-LD SCHEMA TYPE</span>
                <select
                  value={value.jsonLdType || jsonLdOptions[0]}
                  onChange={(e) => patch({ jsonLdType: e.target.value })}
                  className={inputCls}
                >
                  {jsonLdOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="flex items-center gap-2 text-xs text-[#111111] pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={value.robotsIndex}
                onChange={(e) => patch({ robotsIndex: e.target.checked })}
                className="w-4 h-4 accent-[#111111]"
              />
              <span>Allow indexing &amp; include in sitemap.xml</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
