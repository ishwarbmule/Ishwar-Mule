import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '/usr/local/share/bun-global/node_modules/playwright-core/index.mjs';

const ROOT = process.cwd();
const WORK_DIR = path.join(ROOT, 'brag-output', 'work60');
const SHOTS_DIR = path.join(WORK_DIR, 'shots');
const ASSETS_DIR = path.join(ROOT, 'public', 'assets', 'aistudio');
const SRC_IMG_DIR = path.join(ROOT, 'src', 'assets', 'images');
const STILLS_DIR = path.join(WORK_DIR, 'stills');
const FRAMES_DIR = path.join(WORK_DIR, 'frames');

const EXEC_PATH = '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = null;

      if (urlPath === '/' || urlPath === '/composition60.html') {
        filePath = path.join(WORK_DIR, 'composition60.html');
      } else if (urlPath.startsWith('/shots/')) {
        filePath = path.join(SHOTS_DIR, path.basename(urlPath));
      } else if (urlPath.startsWith('/assets/')) {
        filePath = path.join(ASSETS_DIR, path.basename(urlPath));
      } else if (urlPath.startsWith('/srcimg/')) {
        filePath = path.join(SRC_IMG_DIR, path.basename(urlPath));
      }

      if (!filePath || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });

    server.listen(0, '127.0.0.1', () => resolve({ server, port: server.address().port }));
  });
}

async function prepPage(page, port) {
  await page.goto(`http://127.0.0.1:${port}/composition60.html`, { waitUntil: 'networkidle' });
  return page.evaluate(async () => {
    await document.fonts.ready;
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              img.addEventListener('load', res, { once: true });
              img.addEventListener('error', res, { once: true });
            }),
      ),
    );
    return imgs.map((i) => ({ alt: i.alt, ok: i.complete && i.naturalWidth > 0, w: i.naturalWidth, h: i.naturalHeight }));
  });
}

async function main() {
  const mode = process.argv.includes('--full') ? 'full' : 'stills';
  const targetDir = mode === 'full' ? FRAMES_DIR : STILLS_DIR;
  fs.mkdirSync(targetDir, { recursive: true });

  const { server, port } = await startServer();
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      executablePath: fs.existsSync(EXEC_PATH) ? EXEC_PATH : undefined,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--disable-gpu-sandbox'],
    });
    const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('pageerror', (e) => console.error('[pageerror]', e.message));

    const imgReport = await prepPage(page, port);
    console.log('Images checked:', JSON.stringify(imgReport));
    const missing = imgReport.filter((x) => !x.ok);
    if (missing.length > 0) {
      throw new Error(`Broken images detected: ${JSON.stringify(missing)}`);
    }

    if (mode === 'stills') {
      const checks = [
        { name: 'v2_01_intro.png', t: 3.70 },
        { name: 'v2_02_timeline.png', t: 10.60 },
        { name: 'v2_03_geo.png', t: 16.50 },
        { name: 'v2_04_polymint.png', t: 23.00 },
        { name: 'v2_05_creatives.png', t: 29.80 },
        { name: 'v2_06_dmk_erp.png', t: 35.80 },
        { name: 'v2_07_decpm_tg.png', t: 41.20 },
        { name: 'v2_08_websites.png', t: 46.50 },
        { name: 'v2_09_website_launch.png', t: 48.60 },
        { name: 'v2_10_contact_cta.png', t: 57.50 },
      ];
      for (const c of checks) {
        await page.evaluate((t) => window.__setTime(t), c.t);
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        await page.screenshot({ path: path.join(STILLS_DIR, c.name), type: 'png' });
        console.log(`saved ${c.name} @ t=${c.t.toFixed(2)}s`);
      }
    } else {
      const fps = 30;
      const totalFrames = 1800; // exact 60.00s
      const startArg = process.argv.indexOf('--start');
      const endArg = process.argv.indexOf('--end');
      const startFrame = startArg !== -1 ? Number(process.argv[startArg + 1]) : 0;
      const endFrame = endArg !== -1 ? Number(process.argv[endArg + 1]) : totalFrames;
      const count = endFrame - startFrame;
      const workers = 4;
      const started = Date.now();
      let done = 0;

      const pages = [page];
      for (let w = 1; w < workers; w++) {
        const wp = await context.newPage();
        await prepPage(wp, port);
        pages.push(wp);
      }

      await Promise.all(
        pages.map(async (wp, idx) => {
          for (let i = startFrame + idx; i < endFrame; i += workers) {
            const t = i / fps;
            await wp.evaluate((time) => window.__setTime(time), t);
            await wp.screenshot({
              path: path.join(FRAMES_DIR, `f_${String(i).padStart(4, '0')}.png`),
              type: 'png',
              animations: 'disabled',
            });
            done += 1;
            if (done % 150 === 0 || done === count) {
              console.log(`rendered [${startFrame}..${endFrame}] ${done}/${count} elapsed=${((Date.now() - started) / 1000).toFixed(1)}s`);
            }
          }
        }),
      );
    }
  } finally {
    if (browser) await browser.close();
    if (typeof server.closeAllConnections === 'function') server.closeAllConnections();
    server.close();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
