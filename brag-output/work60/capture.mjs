import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '/usr/local/share/bun-global/node_modules/playwright-core/index.mjs';

const EXEC_PATH = '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell';
const OUT_DIR = path.join(process.cwd(), 'brag-output', 'work60', 'shots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const BASE = 'http://127.0.0.1:3000';

async function scrubSensitiveAndDates(page) {
  await page.evaluate(() => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const orig = node.nodeValue || '';
      let next = orig
        .replace(/May\s+2026\s*(to|-|–|—)\s*(Dec\s+2026|Present)/gi, 'Production Release')
        .replace(/May\s+to\s+Dec\s+2026/gi, 'Recent Highlights')
        .replace(/May\s+2026/gi, 'Recent Build')
        .replace(/may to dec 2026/gi, 'recent highlights')
        .replace(/ishwar\.mule007@gmail\.com/gi, 'ishwarmule.in')
        .replace(/ishwar@domainexpansion\.in/gi, 'ishwarmule.in')
        .replace(/\+91\s*95294\s*33664/g, '');
      if (next !== orig) node.nodeValue = next;
    }
  });
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    executablePath: fs.existsSync(EXEC_PATH) ? EXEC_PATH : undefined,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();

    // 1. /case-studies
    await page.goto(`${BASE}/case-studies`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { await document.fonts.ready; });
    await scrubSensitiveAndDates(page);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, 'case-studies.png'), type: 'png' });
    console.log('saved case-studies.png');

    // 2. /blog
    await page.goto(`${BASE}/blog`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => { await document.fonts.ready; });
    await scrubSensitiveAndDates(page);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, 'blog.png'), type: 'png' });
    console.log('saved blog.png');

    // 3. /brandkit (scroll down to Color Tokens & Typography section)
    await page.goto(`${BASE}/brandkit`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      const target = document.getElementById('colors') || document.querySelectorAll('section')[2];
      if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
      else window.scrollTo(0, 1180);
    });
    await scrubSensitiveAndDates(page);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT_DIR, 'brandkit-lower.png'), type: 'png' });
    console.log('saved brandkit-lower.png');
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
