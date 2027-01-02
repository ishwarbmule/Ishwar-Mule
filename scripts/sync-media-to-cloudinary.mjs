import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const CLOUD_NAME = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
const API_KEY = (process.env.CLOUDINARY_API_KEY || '').trim();
const API_SECRET = (process.env.CLOUDINARY_API_SECRET || '').trim();
const ROOT_FOLDER =
  (process.env.CLOUDINARY_FOLDER || 'domain-expansion')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9/_-]+/g, '-')
    .replace(/^\/+|\/+$/g, '') || 'domain-expansion';

if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
  console.error(
    'Missing Cloudinary credentials. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env or environment variables before running npm run media:sync.',
  );
  process.exit(1);
}

const PUBLIC_DIR = path.resolve(process.cwd(), 'public');
const MANIFEST_PATH = path.resolve(process.cwd(), 'src/lib/media-manifest.json');
const IMAGE_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.avif']);
const RAW_EXTS = new Set(['.pdf']);

// Only include active site media (real project screenshots, DE-CPM screens, blog cover, portraits, and DE-CPM PDFs).
const INCLUDE_FILES = [
  '/assets/blog-ai-search-geo.jpg',
  '/assets/ishwar-portrait-print.jpg',
  '/assets/DE-CPM-LinkedIn-Case-Study-Square.pdf',
  '/assets/aistudio/The_RKM_Foundations_website_portfolio_created_by_Ishwar_Mule_e576599c.png',
  '/assets/aistudio/B2B_Ecommerce_website_created_by_Ishwar_Mule_f7f1f62c.png',
  '/assets/aistudio/Eommerce_website_created_by_Ishwar_Mule_07ec44dd.png',
  '/assets/aistudio/the_rajbari_bawali_website_portfolio_by_ishwar_mule_b25a8e64.png',
  '/assets/aistudio/Camaxx_Studio_website_created_by_Ishwar_Mule_b9475f1a.png',
  '/assets/aistudio/DMK_Mart_ERP_Software_created_by_Ishwar_Mule_81f4f500.png',
  '/assets/aistudio/ishwar_mule_profile_photo_digital_marketing_and_branding_and_web_dev_and_software_development_ca86d674.png',
  '/assets/aistudio/DE-CPM-Presentation__3__263853bb.pdf',
];

function collectAssets() {
  const list = new Set();
  for (const rel of INCLUDE_FILES) {
    const abs = path.resolve(PUBLIC_DIR, `.${rel}`);
    if (abs.startsWith(PUBLIC_DIR + path.sep) && fs.existsSync(abs)) {
      list.add(rel);
    }
  }
  const decpmDir = path.resolve(PUBLIC_DIR, 'assets/de-cpm');
  if (fs.existsSync(decpmDir)) {
    for (const file of fs.readdirSync(decpmDir).sort()) {
      const ext = path.extname(file).toLowerCase();
      if (IMAGE_EXTS.has(ext) || RAW_EXTS.has(ext)) {
        list.add(`/assets/de-cpm/${file}`);
      }
    }
  }
  return Array.from(list).sort();
}

function getFolderAndPublicId(webPath) {
  const ext = path.extname(webPath).toLowerCase();
  const base = path
    .basename(webPath, ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'asset';

  if (webPath.startsWith('/assets/de-cpm/')) {
    return { folder: `${ROOT_FOLDER}/de-cpm`, publicId: base };
  }
  if (RAW_EXTS.has(ext)) {
    return { folder: `${ROOT_FOLDER}/documents`, publicId: `${base}${ext}` };
  }
  if (base.includes('portrait') || base.includes('profile_photo') || base.includes('profile-photo')) {
    return { folder: `${ROOT_FOLDER}/profile`, publicId: base };
  }
  if (webPath.startsWith('/assets/aistudio/')) {
    return { folder: `${ROOT_FOLDER}/projects`, publicId: base };
  }
  return { folder: `${ROOT_FOLDER}/site`, publicId: base };
}

function mimeForExt(ext) {
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.avif') return 'image/avif';
  if (ext === '.pdf') return 'application/pdf';
  return 'application/octet-stream';
}

async function uploadOne(webPath) {
  const abs = path.resolve(PUBLIC_DIR, `.${webPath}`);
  if (!abs.startsWith(PUBLIC_DIR + path.sep)) {
    throw new Error(`Refusing path outside public/: ${webPath}`);
  }
  const ext = path.extname(webPath).toLowerCase();
  const resourceType = RAW_EXTS.has(ext) ? 'raw' : 'image';
  const { folder, publicId } = getFolderAndPublicId(webPath);
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const paramsToSign = `folder=${folder}&overwrite=true&public_id=${publicId}&timestamp=${timestamp}${API_SECRET}`;
  const signature = crypto.createHash('sha1').update(paramsToSign).digest('hex');

  const bytes = fs.readFileSync(abs);
  const blob = new Blob([bytes], { type: mimeForExt(ext) });
  const form = new FormData();
  form.append('file', blob, path.basename(abs));
  form.append('api_key', API_KEY);
  form.append('timestamp', timestamp);
  form.append('folder', folder);
  form.append('public_id', publicId);
  form.append('overwrite', 'true');
  form.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUD_NAME)}/${resourceType}/upload`;
  const res = await fetch(endpoint, { method: 'POST', body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(data?.error?.message || `HTTP ${res.status} uploading ${webPath}`);
  }
  return {
    secureUrl: data.secure_url,
    publicId: data.public_id || `${folder}/${publicId}`,
    resourceType,
    bytes: data.bytes || bytes.length,
    width: data.width,
    height: data.height,
    format: data.format || ext.slice(1),
  };
}

async function main() {
  const existing = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : { cloudName: CLOUD_NAME, rootFolder: ROOT_FOLDER, updatedAt: '', assets: {} };

  const files = collectAssets();
  console.log(`Found ${files.length} media files to sync to Cloudinary (${CLOUD_NAME}/${ROOT_FOLDER}).`);

  const assets = { ...(existing.assets || {}) };
  let uploaded = 0;
  let skipped = 0;

  for (const webPath of files) {
    const force = process.argv.includes('--force');
    if (!force && assets[webPath]?.secureUrl?.startsWith(`https://res.cloudinary.com/${CLOUD_NAME}/`)) {
      skipped += 1;
      console.log(`SKIP ${webPath}`);
      continue;
    }
    const entry = await uploadOne(webPath);
    assets[webPath] = entry;
    uploaded += 1;
    console.log(`OK   ${webPath} -> ${entry.secureUrl}`);
  }

  const manifest = {
    cloudName: CLOUD_NAME,
    rootFolder: ROOT_FOLDER,
    updatedAt: new Date().toISOString(),
    assets,
  };
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  console.log(`Done. Uploaded: ${uploaded}, Skipped: ${skipped}, Total manifest entries: ${Object.keys(assets).length}.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
