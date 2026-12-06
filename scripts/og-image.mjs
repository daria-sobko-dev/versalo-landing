// Renders public/og.png (1200x630) from HTML with the same font and palette as the page.
// Usage: node scripts/og-image.mjs   (CHROME_PATH overrides the browser binary)
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const font = readFileSync(`${root}public/fonts/bricolage-latin-wght.woff2`).toString('base64');
const langs = ['Deutsch', 'Français', 'Español', '日本語', 'Italiano', 'Português'];

const html = `<!doctype html><html><head><style>
@font-face{font-family:B;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 800}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#16203a;color:#fff;font-family:B,sans-serif;padding:72px 80px;display:flex;flex-direction:column;justify-content:space-between}
.top{display:flex;align-items:center;gap:16px;font-size:38px;font-weight:700}
h1{font-size:100px;line-height:.95;font-weight:760;letter-spacing:-.03em;max-width:900px}
.row{display:flex;gap:12px;flex-wrap:wrap}
.row span{font-size:26px;font-weight:600;border:2px solid rgba(255,255,255,.3);border-radius:999px;padding:8px 20px}
.row span.on{background:#ffc93c;border-color:#ffc93c;color:#16203a}
</style></head><body>
<div class="top"><svg width="52" height="52" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#2f4be0"/><path d="M8 9h4.6L16 19.5 19.4 9H24l-5.6 14h-4.8z" fill="#ffc93c"/></svg>Versalo</div>
<h1>Sell in 30 languages by Friday</h1>
<div class="row"><span class="on">English</span>${langs.map((l) => `<span>${l}</span>`).join('')}</div>
</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: `${root}public/og.png` });
await browser.close();
console.log('wrote public/og.png');
