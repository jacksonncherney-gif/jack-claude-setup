// Site check for client sites. Run: npm run verify            (serves ./public)
//                                   npm run verify -- <url>     (checks a preview or live URL)
//                                   npm run verify -- --live    (stricter: missing form endpoint fails)
// Screenshots go to verify-output/ (git-ignored). Exit code 1 means at least one FAIL.
// Form submits are intercepted: nothing is really sent.
import http from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const live = args.includes('--live');
let url = args.find((a) => /^https?:\/\//.test(a));
const results = [];
const report = (level, msg) => results.push({ level, msg });

const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml' };
async function serve(dir) {
  const server = http.createServer(async (req, res) => {
    let p = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^(\.\.[\\/])+/, '');
    if (p.endsWith('/') || p.endsWith('\\')) p += 'index.html';
    for (const file of [join(dir, p), join(dir, p + '.html')]) {
      try { const body = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); return res.end(body); } catch {}
    }
    res.writeHead(404); res.end('not found');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return server;
}

const server = url ? null : await serve('public');
if (!url) url = `http://127.0.0.1:${server.address().port}/`;
const origin = new URL(url).origin;
await mkdir('verify-output', { recursive: true });
const browser = await chromium.launch();

try {
  for (const width of [390, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('response', (r) => r.status() >= 400 && r.url().startsWith(origin) && errors.push(`${r.status()} ${r.url()}`));
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.screenshot({ path: `verify-output/home-${width}.png`, fullPage: true });
    report(errors.length ? 'FAIL' : 'PASS', `${width}px: ${errors.length ? 'page errors: ' + [...new Set(errors)].slice(0, 5).join(' | ') : 'no console or loading errors'}`);

    if (width === 390) {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      report(overflow > 1 ? 'FAIL' : 'PASS', overflow > 1 ? `Page scrolls sideways on a phone (${overflow}px too wide)` : 'No sideways scrolling on a phone');

      const tel = await page.$$eval('a[href^="tel:"]', (as) => as.map((a) => ({ href: a.getAttribute('href'), h: a.getBoundingClientRect().height })));
      if (!tel.length) report('FAIL', 'No click-to-call (tel:) link on the page');
      else {
        const bad = [...new Set(tel.map((t) => t.href))].filter((h) => !/^tel:\+?1?\d{10}$/.test(h.replace(/[\s().-]/g, '')));
        report(bad.length ? 'FAIL' : 'PASS', bad.length ? `Badly formatted call links: ${bad.join(', ')}` : `Call links OK (${new Set(tel.map((t) => t.href)).size} number(s))`);
        if (Math.max(...tel.map((t) => t.h)) < 44) report('WARN', 'Every call link is under 44px tall: hard to tap');
      }
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
      await page.waitForTimeout(300);
      const callVisible = await page.$$eval('a[href^="tel:"]', (as) => as.some((a) => { const r = a.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight && getComputedStyle(a).visibility !== 'hidden'; }));
      report(callVisible ? 'PASS' : 'WARN', callVisible ? 'Call button visible mid-scroll (sticky bar works)' : 'No call button on screen mid-scroll: is the sticky call bar missing?');

      const imgs = await page.$$eval('img', (is) => is.map((i) => ({ src: i.currentSrc || i.src, broken: i.complete && i.naturalWidth === 0, alt: i.hasAttribute('alt') })));
      const broken = imgs.filter((i) => i.broken), noAlt = imgs.filter((i) => !i.alt);
      if (broken.length) report('FAIL', `Broken images: ${broken.map((i) => i.src).join(', ')}`);
      if (noAlt.length) report('WARN', `${noAlt.length} image(s) without alt text`);

      const bytes = await page.evaluate(() => performance.getEntriesByType('resource').reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0) + (performance.getEntriesByType('navigation')[0]?.encodedBodySize || 0));
      const mb = (bytes / 1048576).toFixed(2);
      report(bytes > 1.5 * 1048576 ? 'WARN' : 'PASS', `Page weight ${mb} MB${bytes > 1.5 * 1048576 ? ' (over 1.5 MB: slow on phones)' : ''}`);
    }
    await page.close();
  }

  // Internal links, every page reachable from the home page.
  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle' });
  const links = [...new Set(await page.$$eval('a[href]', (as) => as.map((a) => a.href)))].filter((h) => h.startsWith(origin)).map((h) => h.split('#')[0]);
  const dead = [];
  for (const l of [...new Set(links)]) { const r = await page.request.get(l); if (r.status() >= 400) dead.push(`${r.status()} ${l}`); }
  report(dead.length ? 'FAIL' : 'PASS', dead.length ? `Broken links: ${dead.join(', ')}` : `All ${new Set(links).size} internal links load`);

  // Forms: endpoint set, required SMS opt-in, test submit with the request intercepted.
  const forms = await page.$$eval('form', (fs) => fs.map((f, i) => ({ i, id: f.id || `form #${i + 1}`, endpoint: f.dataset.endpoint || f.getAttribute('action') || '', contact: !!f.querySelector('input[type=tel], input[type=email]') })));
  for (const f of forms.filter((x) => x.contact)) {
    const form = (await page.$$('form'))[f.i];
    const optIn = await form.$$eval('input[type=checkbox]', (cs) => cs.filter((c) => c.required && /text|sms|messag/i.test((c.closest('label') || c.parentElement).textContent)).length);
    if (optIn) report('FAIL', `${f.id}: SMS opt-in checkbox is required. It must be optional (A2P 10DLC).`);
    if (!f.endpoint) { report(live ? 'FAIL' : 'WARN', `${f.id}: no endpoint set, so submitted leads go nowhere`); continue; }
    if (/localhost|127\.0\.0\.1|example\.com|webhook\.site|requestbin/i.test(f.endpoint)) report(live ? 'FAIL' : 'WARN', `${f.id}: endpoint looks like a test address (${f.endpoint})`);
    const sent = [];
    await page.route('**/*', (route) => {
      const req = route.request();
      if (req.method() !== 'GET') { sent.push(req.url()); return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); }
      return route.continue();
    });
    await form.evaluate((el) => {
      for (const e of el.elements) {
        if (e.disabled || ['hidden', 'submit', 'button'].includes(e.type)) continue;
        if (e.tagName === 'SELECT') { const o = [...e.options].find((o) => o.value); if (o) e.value = o.value; }
        else if (e.type === 'checkbox') e.checked = e.required;
        else if (e.type === 'radio') { if (!el.querySelector(`input[name="${e.name}"]:checked`)) e.checked = true; }
        else if (e.type === 'tel') e.value = '7635550100';
        else if (e.type === 'email') e.value = 'test@example.com';
        else if (e.type === 'number') e.value = '1';
        else if (e.type === 'date') e.value = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
        else if (/zip|postal/i.test(e.name + e.id)) e.value = '55303';
        else e.value = e.tagName === 'TEXTAREA' ? 'Test from site-verify' : 'Test Lead';
        e.dispatchEvent(new Event('input', { bubbles: true }));
        e.dispatchEvent(new Event('change', { bubbles: true }));
      }
      el.requestSubmit();
    });
    await page.waitForTimeout(1500);
    await page.unroute('**/*');
    const hit = sent.some((s) => s.startsWith(new URL(f.endpoint, url).href));
    report(hit ? 'PASS' : 'FAIL', hit ? `${f.id}: test submit posted to ${f.endpoint} (intercepted, nothing sent)` : `${f.id}: test submit did not reach ${f.endpoint}${sent.length ? ' (went to ' + sent.join(', ') + ')' : ''}`);
  }
  await page.close();
} finally {
  await browser.close();
  server?.close();
}

for (const r of results) console.log(`${r.level.padEnd(4)}  ${r.msg}`);
const fails = results.filter((r) => r.level === 'FAIL').length, warns = results.filter((r) => r.level === 'WARN').length;
console.log(`\n${fails} fail, ${warns} warn. Screenshots: verify-output/home-390.png and home-1440.png`);
process.exit(fails ? 1 : 0);
