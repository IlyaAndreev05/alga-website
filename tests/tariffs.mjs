import assert from 'node:assert/strict';
import { domainToASCII, domainToUnicode } from 'node:url';
import { site } from '../config/site.ts';
import { tariffs } from '../config/tariffs.ts';
import { eventIds } from '../config/events.ts';
import { analytics } from '../config/analytics.ts';
import { calculate, compareCosts, estimateText } from '../lib/calculation.ts';
import { navigation } from '../config/navigation.ts';

assert.equal(new Set(eventIds).size, 23);
assert.ok(eventIds.includes('lead_success'));
assert.ok(!analytics.webvisor || analytics.enabled);
assert.ok(
  !Object.values(site.actions).some(Boolean),
  'Не подключён обработчик или не согласованы условия',
);
assert.match(site.phoneHref, /^tel:\+7\d{10}$/);
assert.match(site.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
assert.ok(site.offer.every((s) => s.trim()) && site.brand && site.address && site.hours);
for (const url of [site.maps, site.twoGis, site.account]) assert.equal(new URL(url).protocol, 'https:');
for (const domain of site.domains) {
  const ascii = domainToASCII(domain);
  assert.ok(ascii && !/[/:@?#]/.test(domain), domain);
  assert.equal(new URL('https://' + domain).hostname, ascii);
  assert.equal(domainToUnicode(ascii), domain);
}
const withheldSections = new Set(['S24', 'S27', 'S28', 'S29']);
const expected = Array.from({ length: 32 }, (_, i) => 'S' + String(i + 1).padStart(2, '0')).filter(
  (id) => !withheldSections.has(id),
);
assert.deepEqual([...site.order].sort(), expected);
assert.equal(site.order[0], 'S01');
for (const [label, path] of [
  ...navigation.nav,
  ...navigation.serviceLinks,
  ...navigation.companyLinks,
]) {
  assert.ok(label && /^\/(?:#s\d\d|blog\/sklad-kazan|[a-z-]+)$/.test(path), path);
  if (path.includes('#')) assert.ok(site.order.includes(path.slice(2).toUpperCase()));
}
assert.equal(new Set(tariffs.operations.map((r) => r.id)).size, 75);
assert.equal(tariffs.operations.length, 75);
const known = (n) => Number.isFinite(n) && n > 0;
for (const r of tariffs.operations)
  assert.ok(
    r.name &&
      r.unit &&
      r.description &&
      r.group &&
      /^PR9-XLSX-\d+$/.test(r.id) &&
      (r.price === null || known(r.price)),
  );
if (tariffs.tiers.length) {
  assert.deepEqual(
    tariffs.tiers.map((t) => t.max),
    [0.5, 1, 5, 15, 30, 100],
  );
  assert.ok(tariffs.tiers.every((t) => known(t.price)));
}
assert.ok(tariffs.storage === null || known(tariffs.storage));
const input = {
  scheme: 'FBS',
  quantity: '100',
  weekly: '1000',
  length: '20',
  width: '10',
  height: '5',
  stock: '100',
  days: '2',
  operations: {},
  incoming: '1',
};
// PDF: 1 л = S, 30 ₽/шт.; 100 шт. × 1 л × 2 суток × 0,06 ₽.
assert.deepEqual(
  tariffs.tiers.map(({ id, max, price }) => [id, max, price]),
  [
    ['XS', 0.5, 20],
    ['S', 1, 30],
    ['M', 5, 40],
    ['L', 15, 50],
    ['XL', 30, 100],
    ['XXL', 100, 250],
  ],
);
assert.equal(tariffs.storage, 0.06);
const realFbs = calculate(input, tariffs);
assert.equal(realFbs.total, 3012);
assert.deepEqual(
  realFbs.lines.map(({ id, amount }) => [id, amount]),
  [
    ['base-processing', 3000],
    ['base-storage', 12],
  ],
);
assert.ok(realFbs.notes.some((note) => note.includes('Скидки не применены')));
const aboveMax = calculate({ ...input, length: '101', width: '100', height: '10' }, tariffs);
assert.equal(aboveMax.total, null);
assert.equal(aboveMax.lines[0].rate, null);
// XLSX: приёмка 5 ₽, маркировка 4 ₽, разгрузка 400 ₽/м³.
const realFbo = calculate(
  {
    ...input,
    scheme: 'FBO',
    operations: { 'PR9-XLSX-15': '100', 'PR9-XLSX-16': '100', 'PR9-XLSX-7': '2' },
  },
  tariffs,
);
assert.equal(realFbo.total, 1700);
// В XLSX указаны 60 ₽ за м³, но период не указан.
assert.equal(tariffs.operations.find((op) => op.id === 'PR9-XLSX-5').price, null);
assert.equal(
  calculate({ ...input, scheme: 'FBO', operations: { 'PR9-XLSX-5': '1' } }, tariffs).total,
  null,
);
// Synthetic rates only. Never copied into the public calculation.
const fake = {
  tiers: [0.5, 1, 5, 15, 30, 100].map((max, i) => ({ max, id: String(i), price: i + 1 })),
  storage: 0.1,
  operations: [],
};
for (const [i, tier] of fake.tiers.entries()) {
  for (const delta of [-0.001, 0, 0.001]) {
    const result = calculate(
      { ...input, length: '10', width: '100', height: String(tier.max + delta) },
      fake,
    );
    assert.equal(result.lines[0].rate, fake.tiers[i + Number(delta > 0)]?.price ?? null);
  }
}
for (const weekly of [
  99, 100, 101, 499, 500, 501, 999, 1000, 1001, 2999, 3000, 3001, 3002, 5999, 6000, 6001, 6002, 9999,
  10000, 10001, 10002,
]) {
  assert.equal(calculate({ ...input, weekly: String(weekly) }, fake).total, 220);
}
for (const qty of ['', '-1', '1e2', '1.2', 'x', '0'])
  assert.equal(calculate({ ...input, quantity: qty }, fake).valid, false);
for (const op of tariffs.operations) {
  const row = calculate({ ...input, scheme: 'FBO', operations: { [op.id]: '2' } }, tariffs);
  assert.equal(row.total, op.price === null ? null : op.price * 2);
  assert.ok(estimateText({ ...input, scheme: 'FBO' }, row).includes(op.name));
}
const costs = {
  rent: '50000',
  payroll: '',
  equipment: '',
  materials: '',
  other: '',
  fulfillment: '42000',
  extra: '',
};
assert.equal(compareCosts(costs).own - compareCosts(costs).outsource, 8000);
assert.equal(compareCosts({ ...costs, extra: '-1' }).outsource, null);
console.log('Config, 75 operations, tier boundaries, weekly volumes, comparison OK');
