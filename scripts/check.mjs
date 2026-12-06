// Acceptance checks for the brief. Usage: node scripts/check.mjs [url]
// Runs against a local preview by default; pass the live URL to check production.
import { chromium } from 'playwright-core';

const url = process.argv[2] ?? 'http://localhost:4321/';
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const results = [];
const check = (name, ok, detail = '') => results.push({ name, ok: !!ok, detail });

await page.goto(url, { waitUntil: 'networkidle' });

// Content + meta
check('H1 exact', (await page.textContent('h1')).trim() === 'Sell in 30 languages by Friday');
check('3 benefit blocks', (await page.locator('.benefit').count()) === 3);
check('Starter $19/month card', /Starter[\s\S]*\$19\s*\/month/.test(await page.textContent('#pricing')));
const meta = await page.evaluate(() => {
  const q = (s, a = 'content') => document.querySelector(s)?.getAttribute(a) ?? null;
  return {
    title: document.title,
    description: q('meta[name="description"]'),
    ogTitle: q('meta[property="og:title"]'),
    ogDescription: q('meta[property="og:description"]'),
    ogImage: q('meta[property="og:image"]'),
    canonical: q('link[rel="canonical"]', 'href'),
  };
});
for (const [k, v] of Object.entries(meta)) check(`meta ${k}`, v, v);
try {
  const og = await page.request.get(meta.ogImage);
  check('og:image reachable', og.ok() && og.headers()['content-type']?.includes('image/png'), `${og.status()} ${og.headers()['content-type']}`);
} catch (e) {
  check('og:image reachable', false, e.message.split('\n')[0]);
}

// Layout at 390px
const overflow = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
check('no horizontal scroll at 390px', overflow.sw <= overflow.cw, JSON.stringify(overflow));
await page.screenshot({ path: 'shots/mobile-full.png', fullPage: true });

// Form: empty submit
await page.locator('#signup').scrollIntoViewIfNeeded();
await page.click('#signup-form button[type=submit]');
check('empty name -> error next to field', (await page.textContent('#name-error')).trim().length > 0, await page.textContent('#name-error'));
check('empty email -> error next to field', (await page.textContent('#email-error')).trim().length > 0, await page.textContent('#email-error'));
check('no dataLayer event on invalid', !(await page.evaluate(() => window.dataLayer.some((e) => e.event === 'generate_lead'))));

// Invalid emails
for (const bad of ['plainaddress', 'a@b', 'a@b.', 'a b@c.com', '@shop.com']) {
  await page.fill('#name', 'Ana');
  await page.fill('#email', bad);
  await page.click('#signup-form button[type=submit]');
  check(`invalid email "${bad}" rejected`, (await page.textContent('#email-error')).trim() && (await page.isVisible('#signup-form')));
}
check('name error clears once filled', (await page.textContent('#name-error')).trim() === '');
await page.screenshot({ path: 'shots/mobile-form-error.png' });

// Valid submit, no reload
await page.evaluate(() => { window.__noReload = true; });
await page.fill('#name', 'Ana Ruiz');
await page.fill('#email', 'ana@linenandco.com');
await page.click('#signup-form button[type=submit]');
await page.waitForSelector('#signup-success', { state: 'visible' });
check('success message shown', await page.isVisible('#signup-success'), await page.textContent('#success-text'));
check('page not reloaded', await page.evaluate(() => window.__noReload === true));
const events = await page.evaluate(() => window.dataLayer.filter((e) => e.event === 'generate_lead'));
check('dataLayer push exact & once', events.length === 1 && JSON.stringify(events[0]) === JSON.stringify({ event: 'generate_lead', plan: 'starter' }), JSON.stringify(events));
await page.screenshot({ path: 'shots/mobile-success.png' });

// Desktop screenshot
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(url, { waitUntil: 'networkidle' });
await page.screenshot({ path: 'shots/desktop.png', fullPage: true });

await browser.close();
let failed = 0;
for (const r of results) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.detail ? `  — ${String(r.detail).slice(0, 110)}` : ''}`);
}
console.log(failed ? `\n${failed} failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
