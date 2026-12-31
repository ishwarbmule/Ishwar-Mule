import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Maximize2, RotateCcw, Search, X } from 'lucide-react';
import {
  buildCloudinaryUrl,
  CLOUDINARY_CREATIVES,
  computeCategorySummaries,
  computeClientSummaries,
  filterCloudinaryAssets,
  formatAssetSize,
  getOrientationLabel,
  groupAssetsByCategory,
  type AssetOrientation,
  type CloudinaryCreativeItem,
} from '@/src/lib/cloudinary';
import { cn } from '@/src/lib/utils';

const ORIENTATION_OPTIONS: { value: 'all' | AssetOrientation; label: string }[] = [
  { value: 'all', label: 'All Sizes' },
  { value: 'square', label: 'Square' },
  { value: 'landscape', label: 'Horizontal' },
  { value: 'portrait', label: 'Portrait' },
];

export function CreativeDesignsArchive() {
  const [categorySlug, setCategorySlug] = useState<string>('all');
  const [clientSlug, setClientSlug] = useState<string>('all');
  const [orientation, setOrientation] = useState<'all' | AssetOrientation>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const categorySummaries = useMemo(
    () => computeCategorySummaries(CLOUDINARY_CREATIVES),
    [],
  );

  const clientSummaries = useMemo(
    () => computeClientSummaries(CLOUDINARY_CREATIVES),
    [],
  );

  const filtered = useMemo(
    () =>
      filterCloudinaryAssets(CLOUDINARY_CREATIVES, {
        categorySlug,
        clientSlug,
        orientation,
        query,
      }),
    [categorySlug, clientSlug, orientation, query],
  );

  const groups = useMemo(() => groupAssetsByCategory(filtered), [filtered]);

  const orderedItems = useMemo(
    () => groups.flatMap((group) => group.items),
    [groups],
  );

  const selectedIndex = useMemo(() => {
    if (!selectedId) return -1;
    return orderedItems.findIndex((item) => item.id === selectedId);
  }, [orderedItems, selectedId]);

  const selected: CloudinaryCreativeItem | null =
    selectedIndex >= 0 ? orderedItems[selectedIndex] : null;

  const hasActiveFilters =
    categorySlug !== 'all' ||
    clientSlug !== 'all' ||
    orientation !== 'all' ||
    query.trim().length > 0;

  const resetFilters = () => {
    setCategorySlug('all');
    setClientSlug('all');
    setOrientation('all');
    setQuery('');
  };

  useEffect(() => {
    if (!selected) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      } else if (e.key === 'ArrowRight' && orderedItems.length > 1) {
        const nextIdx = (selectedIndex + 1) % orderedItems.length;
        setSelectedId(orderedItems[nextIdx].id);
      } else if (e.key === 'ArrowLeft' && orderedItems.length > 1) {
        const prevIdx = (selectedIndex - 1 + orderedItems.length) % orderedItems.length;
        setSelectedId(orderedItems[prevIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected, selectedIndex, orderedItems]);

  const renderCard = (item: CloudinaryCreativeItem, isIdentityLogo: boolean) => {
    const thumbWidth = isIdentityLogo
      ? 400
      : item.orientation === 'landscape'
        ? 840
        : 640;
    const thumbUrl = buildCloudinaryUrl(item.secureUrl, {
      width: thumbWidth,
      quality: 'auto',
    });

    return (
      <article
        key={item.id}
        className={cn(
          'group border border-[#111111] bg-white overflow-hidden',
          !isIdentityLogo && 'break-inside-avoid mb-3.5',
        )}
      >
        <button
          type="button"
          onClick={() => setSelectedId(item.id)}
          className={cn(
            'relative block w-full overflow-hidden border-b border-[#e5e5e5] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#111111]',
            isIdentityLogo
              ? 'aspect-square bg-white p-6 flex items-center justify-center'
              : 'bg-[#f4f4f5]',
          )}
          style={
            !isIdentityLogo && item.width > 0 && item.height > 0
              ? { aspectRatio: `${item.width} / ${item.height}` }
              : undefined
          }
          aria-label={`Inspect ${item.title}`}
        >
          <img
            src={thumbUrl}
            alt={`${item.client}: ${item.title}`}
            width={item.width}
            height={item.height}
            loading="lazy"
            decoding="async"
            className={cn(
              'media-gray-hover',
              isIdentityLogo
                ? 'max-w-full max-h-full w-auto h-auto object-contain'
                : 'w-full h-full object-cover block',
            )}
          />
          <span className="absolute right-2 bottom-2 w-7 h-7 bg-white/95 border border-[#111111] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <Maximize2 className="w-3.5 h-3.5 text-[#111111]" />
          </span>
        </button>

        <div className="p-2.5 space-y-1">
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#525252]">
            <span className="font-semibold text-[#111111] truncate">{item.client}</span>
            <span className="uppercase shrink-0">{getOrientationLabel(item.orientation)}</span>
          </div>
          <div className="text-xs font-medium text-[#111111] leading-snug" title={item.title}>
            {item.title}
          </div>
          <div className="font-mono text-[10px] text-[#666666] flex items-center justify-between gap-2 pt-1 border-t border-[#ececec] tabular">
            <span className="truncate">{item.format.toUpperCase()}</span>
            <span className="shrink-0">
              {item.width}x{item.height}
            </span>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="creative-designs" className="space-y-6 scroll-mt-20">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#111111] pb-2">
        <h2 className="font-mono text-xs font-semibold text-[#111111]">
          04. CREATIVE DESIGNS &amp; CAMPAIGN ARCHIVE ({CLOUDINARY_CREATIVES.length})
        </h2>
        <span className="font-mono text-[11px] text-[#666666]">
          CDN WebP/AVIF · Masonry by frame size · Hover for true color
        </span>
      </div>

      {/* Category & Facet Filter Bar */}
      <div className="border border-[#111111] bg-[#fafafa] p-3 space-y-3">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter creative designs by category"
        >
          <button
            type="button"
            aria-pressed={categorySlug === 'all'}
            onClick={() => setCategorySlug('all')}
            className={cn(
              'px-3 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer tabular',
              categorySlug === 'all'
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#404040] border-[#d4d4d4] hover:border-[#111111] hover:text-[#111111]',
            )}
          >
            All Categories ({CLOUDINARY_CREATIVES.length})
          </button>
          {categorySummaries.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              aria-pressed={categorySlug === cat.slug}
              onClick={() => setCategorySlug(cat.slug)}
              className={cn(
                'px-3 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors cursor-pointer tabular',
                categorySlug === cat.slug
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-white text-[#404040] border-[#d4d4d4] hover:border-[#111111] hover:text-[#111111]',
              )}
            >
              {cat.name} ({cat.count})
            </button>
          ))}
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2.5 border-t border-[#e5e5e5]">
          <div className="flex flex-wrap items-center gap-2">
            <div
              className="flex flex-wrap items-center gap-1"
              role="group"
              aria-label="Filter creative designs by frame size"
            >
              {ORIENTATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={orientation === opt.value}
                  onClick={() => setOrientation(opt.value)}
                  className={cn(
                    'px-2.5 py-1 text-xs border transition-colors cursor-pointer whitespace-nowrap',
                    orientation === opt.value
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#404040] border-[#d4d4d4] hover:border-[#111111]',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs text-[#525252]">
              <span className="sr-only">Filter creative designs by client</span>
              <select
                value={clientSlug}
                onChange={(e) => setClientSlug(e.target.value)}
                aria-label="Filter by client"
                className="h-7 px-2.5 bg-white border border-[#d4d4d4] focus:border-[#111111] focus:outline-none text-xs text-[#111111] cursor-pointer"
              >
                <option value="all">All Clients ({clientSummaries.length})</option>
                {clientSummaries.map((client) => (
                  <option key={client.slug} value={client.slug}>
                    {client.name} ({client.count})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex items-center gap-2">
            <label className="relative flex items-center flex-1 lg:w-60">
              <span className="sr-only">Search creative designs</span>
              <Search className="w-3.5 h-3.5 text-[#666666] absolute left-3 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search campaigns or clients..."
                className="w-full h-8 pl-8 pr-3 bg-white border border-[#d4d4d4] focus:border-[#111111] focus:outline-none text-xs text-[#111111] placeholder:text-[#737373]"
              />
            </label>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 h-8 px-2.5 text-xs font-medium border border-[#111111] bg-white text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] text-[#666666] pt-1 border-t border-[#ececec] tabular">
          <span>
            SHOWING {filtered.length} OF {CLOUDINARY_CREATIVES.length} ASSETS ACROSS {groups.length}{' '}
            {groups.length === 1 ? 'CATEGORY' : 'CATEGORIES'}
          </span>
          <span>Click any frame to open full-color preview</span>
        </div>
      </div>

      {/* Category-Separated Masonry Sections */}
      {groups.length === 0 ? (
        <div className="border border-[#d4d4d4] bg-white p-10 text-center space-y-2">
          <p className="text-sm font-medium text-[#111111]">No matching creatives</p>
          <p className="text-xs text-[#666666]">Reset filters or adjust your search keyword.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-2 px-3 py-1.5 text-xs font-medium border border-[#111111] text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="space-y-10">
          {groups.map((group) => {
            const isIdentity = group.slug === 'brand-identity';
            return (
              <section
                key={group.slug}
                aria-labelledby={`cat-${group.slug}`}
                className="space-y-4"
              >
                <div className="border border-[#111111] bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <h3
                      id={`cat-${group.slug}`}
                      className="font-mono text-xs font-semibold text-[#111111] uppercase"
                    >
                      {group.index} · {group.name}
                    </h3>
                    <p className="text-xs text-[#525252] leading-relaxed">
                      {group.description}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-[#111111] shrink-0 tabular">
                    {group.items.length} {group.items.length === 1 ? 'PIECE' : 'PIECES'}
                  </span>
                </div>

                {isIdentity ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                    {group.items.map((item) => renderCard(item, true))}
                  </div>
                ) : (
                  <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-3.5">
                    {group.items.map((item) => renderCard(item, false))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Full-Resolution True-Color Lightbox with Prev/Next (portaled to escape ancestor transforms) */}
      {selected &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selected.title}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setSelectedId(null)}
          >
            <div
              className="bg-white border border-[#111111] max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="px-4 py-3 border-b border-[#111111] flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#111111] truncate">
                    {selected.client}: {selected.title}
                  </h3>
                  <p className="font-mono text-[10.5px] text-[#525252] truncate tabular">
                    {selected.category} · {getOrientationLabel(selected.orientation)} ·{' '}
                    {selected.width} x {selected.height} · {selected.format.toUpperCase()} · Original{' '}
                    {formatAssetSize(selected.bytes)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="hidden sm:inline font-mono text-[10.5px] text-[#525252] tabular">
                    {selectedIndex + 1} / {orderedItems.length}
                  </span>
                  {orderedItems.length > 1 && (
                    <>
                      <button
                        type="button"
                        aria-label="Previous creative"
                        onClick={() => {
                          const prevIdx =
                            (selectedIndex - 1 + orderedItems.length) % orderedItems.length;
                          setSelectedId(orderedItems[prevIdx].id);
                        }}
                        className="w-8 h-8 border border-[#111111] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Next creative"
                        onClick={() => {
                          const nextIdx = (selectedIndex + 1) % orderedItems.length;
                          setSelectedId(orderedItems[nextIdx].id);
                        }}
                        className="w-8 h-8 border border-[#111111] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    aria-label="Close creative preview"
                    onClick={() => setSelectedId(null)}
                    className="w-8 h-8 border border-[#111111] flex items-center justify-center text-[#111111] hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="flex-1 bg-[#f4f4f5] overflow-auto flex items-center justify-center p-4 min-h-[260px]">
                <img
                  src={buildCloudinaryUrl(selected.secureUrl, { width: 1600, quality: 'auto' })}
                  alt={`${selected.client}: ${selected.title}`}
                  className="max-w-full max-h-[74vh] object-contain"
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
