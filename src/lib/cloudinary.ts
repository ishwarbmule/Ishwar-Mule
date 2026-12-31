import rawAssets from './cloudinary-assets.json';

export type AssetOrientation = 'square' | 'landscape' | 'portrait' | 'unknown';

export interface CloudinaryCreativeItem {
  id: string;
  title: string;
  client: string;
  clientSlug: string;
  category: string;
  categorySlug: string;
  orientation: AssetOrientation;
  secureUrl: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
}

export interface CloudinaryTransformOptions {
  width?: number;
  quality?: 'auto' | 'auto:good' | 'auto:eco' | number;
  format?: 'auto' | 'webp' | 'avif';
}

export interface ClientSummary {
  slug: string;
  name: string;
  count: number;
}

export interface CategoryMeta {
  slug: string;
  name: string;
  index: string;
  description: string;
}

export interface CategorySummary extends CategoryMeta {
  count: number;
}

export interface CategoryGroup extends CategoryMeta {
  items: CloudinaryCreativeItem[];
}

export interface CreativeFilterOptions {
  categorySlug?: string;
  clientSlug?: string;
  orientation?: 'all' | AssetOrientation;
  query?: string;
}

export const CATEGORY_META: readonly CategoryMeta[] = [
  {
    slug: 'brand-identity',
    name: 'Brand Identity',
    index: '04.1',
    description: 'Logos and visual marks prepared for print, packaging, and digital surfaces.',
  },
  {
    slug: 'brand-marketing',
    name: 'Brand Marketing',
    index: '04.2',
    description: 'Outdoor hoardings, print posters, trade backdrops, and corporate brand visuals.',
  },
  {
    slug: 'social-media',
    name: 'Social Media',
    index: '04.3',
    description: 'Organic feed systems, product posts, carousels, and community content.',
  },
  {
    slug: 'paid-ads',
    name: 'Paid Ads',
    index: '04.4',
    description: 'Wide display banners and conversion creatives for Meta, Google, and LinkedIn.',
  },
  {
    slug: 'promotional',
    name: 'Promotional Campaigns',
    index: '04.5',
    description: 'Product launches, festive offers, event promos, and vertical story frames.',
  },
] as const;

export const CLOUDINARY_CLOUD_NAME = rawAssets.cloudName;
export const CLOUDINARY_ROOT_FOLDER = rawAssets.rootFolder;
export const CLOUDINARY_CREATIVES: CloudinaryCreativeItem[] =
  rawAssets.items as CloudinaryCreativeItem[];

/**
 * Inserts Cloudinary delivery transforms (f_auto, q_auto, c_limit, w_*) right after /upload/.
 * Leaves non-Cloudinary URLs untouched.
 */
export function buildCloudinaryUrl(
  secureUrl: string,
  options: CloudinaryTransformOptions = {},
): string {
  const marker = '/image/upload/';
  const idx = secureUrl.indexOf(marker);
  if (idx === -1) return secureUrl;

  const transforms: string[] = [
    `f_${options.format ?? 'auto'}`,
    `q_${options.quality ?? 'auto'}`,
  ];
  if (options.width && Number.isFinite(options.width) && options.width > 0) {
    transforms.push('c_limit', `w_${Math.round(options.width)}`);
  }

  const prefix = secureUrl.slice(0, idx + marker.length);
  const remainder = secureUrl.slice(idx + marker.length);
  return `${prefix}${transforms.join(',')}/${remainder}`;
}

export function getOrientationLabel(orientation: AssetOrientation): string {
  if (orientation === 'landscape') return 'Horizontal';
  if (orientation === 'portrait') return 'Portrait';
  if (orientation === 'square') return 'Square';
  return 'Auto';
}

export function computeClientSummaries(items: CloudinaryCreativeItem[]): ClientSummary[] {
  const map = new Map<string, ClientSummary>();
  for (const item of items) {
    const existing = map.get(item.clientSlug);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(item.clientSlug, {
        slug: item.clientSlug,
        name: item.client,
        count: 1,
      });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function computeCategorySummaries(items: CloudinaryCreativeItem[]): CategorySummary[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    counts.set(item.categorySlug, (counts.get(item.categorySlug) ?? 0) + 1);
  }
  return CATEGORY_META.map((meta) => ({
    ...meta,
    count: counts.get(meta.slug) ?? 0,
  }));
}

export function filterCloudinaryAssets(
  items: CloudinaryCreativeItem[],
  filters: CreativeFilterOptions = {},
): CloudinaryCreativeItem[] {
  const categorySlug = filters.categorySlug ?? 'all';
  const clientSlug = filters.clientSlug ?? 'all';
  const orientation = filters.orientation ?? 'all';
  const normalized = (filters.query ?? '').trim().toLowerCase();

  return items.filter((item) => {
    if (categorySlug !== 'all' && item.categorySlug !== categorySlug) return false;
    if (clientSlug !== 'all' && item.clientSlug !== clientSlug) return false;
    if (orientation !== 'all' && item.orientation !== orientation) return false;
    if (normalized) {
      const hay = `${item.title} ${item.client} ${item.category} ${item.id}`.toLowerCase();
      if (!hay.includes(normalized)) return false;
    }
    return true;
  });
}

export function groupAssetsByCategory(items: CloudinaryCreativeItem[]): CategoryGroup[] {
  const buckets = new Map<string, CloudinaryCreativeItem[]>();
  for (const item of items) {
    const bucket = buckets.get(item.categorySlug);
    if (bucket) {
      bucket.push(item);
    } else {
      buckets.set(item.categorySlug, [item]);
    }
  }

  const ordered: CategoryGroup[] = [];
  const handled = new Set<string>();

  for (const meta of CATEGORY_META) {
    const groupItems = buckets.get(meta.slug);
    if (groupItems && groupItems.length > 0) {
      ordered.push({ ...meta, items: groupItems });
      handled.add(meta.slug);
    }
  }

  let extraIdx = ordered.length + 1;
  for (const [slug, groupItems] of buckets.entries()) {
    if (handled.has(slug) || groupItems.length === 0) continue;
    ordered.push({
      slug,
      name: groupItems[0].category,
      index: `04.${extraIdx}`,
      description: 'Archived creative campaign assets.',
      items: groupItems,
    });
    extraIdx += 1;
  }

  return ordered;
}

export function formatAssetSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return 'N/A';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
