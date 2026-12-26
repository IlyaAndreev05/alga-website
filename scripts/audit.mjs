import { chromium } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.AUDIT_URL || 'http://localhost:3000';
const root = process.env.AUDIT_ROOT || '.';
const files = (dir) => readdirSync(join(root, dir), { recursive: true }).map((f) => join(root, dir, f));
const bytes = (paths) => paths.reduce((sum, f) => sum + statSync(f).size, 0);
const build = files('.next/static');
const result = {
  js: bytes(build.filter((f) => f.endsWith('.js'))),
  css: bytes(build.filter((f) => f.endsWith('.css'))),
  pages: {},
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  for (const path of readdirSync(join(root, '.next/server/app'), { recursive: true })) {
    if (!path.endsWith('.html') || path.startsWith('_')) continue;
    const route = path === 'index.html' ? '/' : '/' + path.slice(0, -5) + '/';
    await page.goto(base + route);
    for (const width of [375, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      });
      const styles = await page.evaluate(() => {
        const sets = {};
        for (const element of document.querySelectorAll('body *')) {
          if (!element.getClientRects().length) continue;
          const s = getComputedStyle(element);
          const groups = {
            color: [s.color, s.backgroundColor],
            font: [s.fontFamily],
            size: [s.fontSize],
            space: [
              s.rowGap,
              s.columnGap,
              ...['Top', 'Right', 'Bottom', 'Left'].flatMap((side) => [
                s['margin' + side],
                s['padding' + side],
              ]),
            ],
            radius: [
              s.borderTopLeftRadius,
              s.borderTopRightRadius,
              s.borderBottomLeftRadius,
              s.borderBottomRightRadius,
            ],
            border: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth],
            shadow: [s.boxShadow],
            icon: element.matches('svg') ? [s.width + ' × ' + s.height] : [],
          };
          for (const [key, values] of Object.entries(groups))
            for (const v of values) (sets[key] ??= new Set()).add(v);
        }
        return Object.fromEntries(Object.entries(sets).map(([k, set]) => [k, [...set]]));
      });
      const issues =
        width === 1440
          ? (await new AxeBuilder({ page }).analyze()).violations.map(({ id, nodes }) => ({
              id,
              nodes: nodes.map((n) => [n.target, n.failureSummary]),
            }))
          : [];
      result.pages[route + width] = { styles, issues };
    }
  }
  const groups = {};
  for (const { styles } of Object.values(result.pages))
    for (const [key, values] of Object.entries(styles))
      for (const v of values) (groups[key] ??= new Set()).add(v);
  result.counts = Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, v.size]));
  result.counts.total = new Set(Object.values(groups).flatMap((set) => [...set])).size;
  result.counts.axe = Object.values(result.pages).flatMap((p) =>
    p.issues.flatMap((i) => i.nodes),
  ).length;
  mkdirSync('reports', { recursive: true });
  writeFileSync(process.env.AUDIT_FILE || 'reports/design.json', JSON.stringify(result, null, 2));
  console.log(result.js, result.css, result.counts);
} finally {
  await browser.close();
}
