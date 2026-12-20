// Build-output check for the shared Oriz kit shell. Run after `pnpm build`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const read = (p) => readFileSync(new URL(`../out/${p}`, import.meta.url), 'utf8');
const pages = { home: read('index.html'), schemes: read('schemes/index.html') };

for (const [name, html] of Object.entries(pages)) {
  const header = html.match(/<header[\s\S]*?<\/header>/)?.[0] ?? '';
  const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';

  test(`${name}: header uses the kit shell with no pills and nothing sticky`, () => {
    assert.ok(header.includes('data-oriz-header'), 'kit header present');
    assert.ok(!header.includes('rounded-full'), 'no rounded-full in header');
    assert.ok(!/\bsticky\b/.test(header), 'header is not sticky');
    assert.match(header, /aria-current="page"[^>]*bg-muted|bg-muted[^>]*aria-current="page"/, 'current page gets bg-muted');
    assert.equal((header.match(/data-oriz-palette-open/g) ?? []).length, 1, 'one search button');
  });

  test(`${name}: page uses the kit page frame and sidebar`, () => {
    assert.ok(html.includes('data-oriz-frame-grid'), 'PageFrame grid present');
    assert.match(html, /<nav[^>]*aria-label="Sidebar"/, 'kit sidebar present');
    assert.match(html, /<nav[^>]*aria-label="Sidebar"[\s\S]*?href="\/civic\/schemes\/"/, 'sidebar links the scheme finder');
  });

  test(`${name}: kit footer says AGPL-3.0-or-later, links Cookies, and has no MIT wording`, () => {
    assert.ok(footer.includes('AGPL-3.0-or-later'), 'AGPL license line');
    assert.match(footer, />Cookies</, 'legal link is "Cookies"');
    assert.ok(!footer.includes('Cookie policy'), 'no old "Cookie policy" label');
    assert.ok(!/\bMIT\b/.test(html), 'no MIT wording on the page');
    const labels = [...html.matchAll(/<(?:nav|aside)[^>]*aria-label="([^"]*)"/g)].map((m) => m[1]);
    assert.deepEqual(labels, [...new Set(labels)], 'landmark labels are unique');
  });

  test(`${name}: kit button classes are generated in the CSS`, () => {
    const css = [...html.matchAll(/href="([^"]+\.css)"/g)].map((m) => read(m[1].replace(/^\//, ''))).join('\n');
    assert.ok(css.includes('rounded-\\[0\\.5rem\\]'), 'shell nav button radius class generated');
  });
}

test('home: link grid uses kit LinkCards with descriptions', () => {
  const main = pages.home.match(/<main[\s\S]*?<\/main>/)?.[0] ?? '';
  assert.ok(main.includes('data-oriz-card-description'), 'kit LinkCard with a description');
  assert.match(main, /href="\/civic\/schemes\/"/, 'card links the scheme finder');
  assert.ok(!main.includes('rounded-lg border p-4'), 'no home-made card style');
});
