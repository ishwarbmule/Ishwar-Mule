import rawManifest from './media-manifest.json';
import { buildCloudinaryUrl, type CloudinaryTransformOptions } from './cloudinary';

export interface MediaManifestEntry {
  secureUrl: string;
  publicId: string;
  resourceType: 'image' | 'raw';
  bytes?: number;
  width?: number;
  height?: number;
  format?: string;
}

interface MediaManifestFile {
  cloudName: string;
  rootFolder: string;
  updatedAt: string;
  assets: Record<string, MediaManifestEntry>;
}

const MANIFEST = rawManifest as unknown as MediaManifestFile;

export function isCloudinaryUrl(url?: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'res.cloudinary.com';
  } catch {
    return false;
  }
}

/**
 * Resolves any local /assets/... path to its synced Cloudinary CDN URL when present
 * in src/lib/media-manifest.json. Applies f_auto,q_auto optimization to Cloudinary image URLs.
 * Falls back cleanly to the original path before Cloudinary credentials are configured.
 */
export function resolveMediaUrl(
  src?: string,
  transform?: CloudinaryTransformOptions,
  manifest: Record<string, MediaManifestEntry> = MANIFEST.assets,
): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (!trimmed) return '';

  if (isCloudinaryUrl(trimmed)) {
    return buildCloudinaryUrl(trimmed, transform);
  }

  const normalizedKey = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  const entry = manifest[normalizedKey] ?? manifest[trimmed];
  if (entry && entry.secureUrl) {
    if (entry.resourceType === 'image' && isCloudinaryUrl(entry.secureUrl)) {
      return buildCloudinaryUrl(entry.secureUrl, transform);
    }
    return entry.secureUrl;
  }

  return trimmed;
}

export function getMediaManifestStats(): {
  cloudName: string;
  rootFolder: string;
  updatedAt: string;
  syncedCount: number;
} {
  return {
    cloudName: MANIFEST.cloudName || '',
    rootFolder: MANIFEST.rootFolder || 'domain-expansion',
    updatedAt: MANIFEST.updatedAt || '',
    syncedCount: Object.keys(MANIFEST.assets || {}).length,
  };
}
