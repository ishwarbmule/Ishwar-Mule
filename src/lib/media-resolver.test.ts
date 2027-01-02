import test from 'node:test';
import assert from 'node:assert/strict';
import { isCloudinaryUrl, resolveMediaUrl, type MediaManifestEntry } from './media-resolver';

test('isCloudinaryUrl only accepts https res.cloudinary.com hosts', () => {
  assert.equal(
    isCloudinaryUrl('https://res.cloudinary.com/ishwar007/image/upload/v1/demo.png'),
    true,
  );
  assert.equal(isCloudinaryUrl('http://res.cloudinary.com/ishwar007/image/upload/v1/demo.png'), false);
  assert.equal(isCloudinaryUrl('/assets/de-cpm/dashboard.jpg'), false);
  assert.equal(isCloudinaryUrl('https://evil.example/res.cloudinary.com/demo.png'), false);
  assert.equal(isCloudinaryUrl(''), false);
});

test('resolveMediaUrl maps local paths to Cloudinary URLs with transforms and falls back safely', () => {
  const sampleManifest: Record<string, MediaManifestEntry> = {
    '/assets/aistudio/DMK_Mart_ERP_Software_created_by_Ishwar_Mule_81f4f500.png': {
      secureUrl: 'https://res.cloudinary.com/ishwar007/image/upload/v1/domain-expansion/projects/dmk.png',
      publicId: 'domain-expansion/projects/dmk',
      resourceType: 'image',
    },
    '/assets/DE-CPM-LinkedIn-Case-Study-Square.pdf': {
      secureUrl: 'https://res.cloudinary.com/ishwar007/raw/upload/v1/domain-expansion/documents/deck.pdf',
      publicId: 'domain-expansion/documents/deck.pdf',
      resourceType: 'raw',
    },
  };

  assert.equal(
    resolveMediaUrl(
      '/assets/aistudio/DMK_Mart_ERP_Software_created_by_Ishwar_Mule_81f4f500.png',
      { width: 1200 },
      sampleManifest,
    ),
    'https://res.cloudinary.com/ishwar007/image/upload/f_auto,q_auto,c_limit,w_1200/v1/domain-expansion/projects/dmk.png',
  );

  // Raw PDFs stay untouched without image transforms.
  assert.equal(
    resolveMediaUrl('/assets/DE-CPM-LinkedIn-Case-Study-Square.pdf', { width: 1200 }, sampleManifest),
    'https://res.cloudinary.com/ishwar007/raw/upload/v1/domain-expansion/documents/deck.pdf',
  );

  // Unsynced local paths fall back cleanly so images never break before credentials are added.
  assert.equal(
    resolveMediaUrl('/assets/de-cpm/dashboard.jpg', { width: 1200 }, sampleManifest),
    '/assets/de-cpm/dashboard.jpg',
  );

  // Existing Cloudinary URLs receive delivery transforms directly.
  assert.equal(
    resolveMediaUrl(
      'https://res.cloudinary.com/ishwar007/image/upload/v9/demo.jpg',
      { width: 800 },
      sampleManifest,
    ),
    'https://res.cloudinary.com/ishwar007/image/upload/f_auto,q_auto,c_limit,w_800/v9/demo.jpg',
  );
});
