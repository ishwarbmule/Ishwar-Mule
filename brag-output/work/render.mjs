import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '/usr/local/share/bun-global/node_modules/playwright-core/index.mjs';

const ROOT = process.cwd();
const WORK_DIR = path.join(ROOT, 'brag-output', 'work');
const SHOTS_DIR = path.join(WORK_DIR, 'shots');
const ASSETS_DIR = path.join(ROOT, 'public', 'assets', 'aistudio');
const STILLS_DIR = path.join(WORK_DIR, 'stills');
const FRAMES_DIR = path.join(WORK_DIR, 'frames');

const EXEC_PATH = '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.css': 'text/css',
  '.js': 'text/javascript',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = null;

      if (urlPath === '/' || urlPath === '/composition.html') {
        filePath = path.join(WORK_DIR, 'composition.html');
      } else if (urlPath.startsWith('/shots/')) {
        filePath = path.join(SHOTS_DIR, path.basename(urlPath));
      } else if (urlPath.startsWith('/assets/')) {
        filePath = path.join(ASSETS_DIR, path.basename(urlPath));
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

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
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
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu-sandbox',
      ],
    });

    const context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') console.error('[page error]', msg.text());
    });
    page.on('pageerror', (err) => console.error('[pageexception]', err.message));

    await page.goto(`http://127.0.0.1:${port}/composition.html`, { waitUntil: 'networkidle' });

    // Wait for fonts and all images to load completely
    const assetReport = await page.evaluate(async () => {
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
      return {
        fontsLoaded: Array.from(document.fonts)
          .filter((f) => f.status === 'loaded')
          .map((f) => `${f.family}:${f.weight}`),
        images: imgs.map((i) => ({
          alt: i.alt,
          complete: i.complete,
          w: i.naturalWidth,
          h: i.naturalHeight,
        })),
      };
    });

    console.log('Assets loaded:', JSON.stringify(assetReport, null, 2));

    if (mode === 'stills') {
      const timestamps = [
        { name: '01_hook_mid.png', t: 0.70 },
        { name: '01_hook_settled.png', t: 2.80 },
        { name: '02_id_gray.png', t: 4.90 },
        { name: '02_id_color_poster.png', t: 6.05 },
        { name: '03_proof_mid.png', t: 7.50 },
        { name: '03_proof_settled.png', t: 9.20 },
        { name: '04_portfolio.png', t: 11.40 },
        { name: '04_wipe.png', t: 12.82 },
        { name: '04_brandkit.png', t: 13.80 },
        { name: '05_split_color.png', t: 17.00 },
        { name: '06_outro_settled.png', t: 19.30 },
      ];

      for (const shot of timestamps) {
        await page.evaluate((t) => window.__setTime(t), shot.t);
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
        const out = path.join(STILLS_DIR, shot.name);
        await page.screenshot({ path: out, type: 'png' });
        console.log(`saved ${shot.name} @ t=${shot.t.toFixed(2)}s`);
      }
    } else {
      const fps = 30;
      const totalFrames = 600; // 20.00s exact
      const workers = 4;
      const started = Date.now();
      let done = 0;

      const workerPages = [page];
      for (let w = 1; w < workers; w++) {
        const wp = await context.newPage();
        await wp.goto(`http://127.0.0.1:${port}/composition.html`, { waitUntil: 'networkidle' });
        await wp.evaluate(async () => {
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
        });
        workerPages.push(wp);
      }

      await Promise.all(
        workerPages.map(async (wp, wIdx) => {
          for (let i = wIdx; i < totalFrames; i += workers) {
            const t = i / fps;
            await wp.evaluate((time) => window.__setTime(time), t);
            const fileName = `f_${String(i).padStart(4, '0')}.png`;
            await wp.screenshot({
              path: path.join(FRAMES_DIR, fileName),
              type: 'png',
              animations: 'disabled',
            });
            done += 1;
            if (done % 100 === 0 || done === totalFrames) {
              const elapsed = ((Date.now() - started) / 1000).toFixed(1);
              console.log(`rendered ${done}/${totalFrames} frames elapsed=${elapsed}s`);
            }
          }
        }),
      );
    }
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
