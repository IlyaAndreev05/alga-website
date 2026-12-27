import assert from 'node:assert/strict';
import { domainToASCII, domainToUnicode } from 'node:url';
import { site } from '../config/site.ts';
import { operations } from '../config/tariffs.ts';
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
assert.equal(new Set(site.order).size, 22);
assert.equal(site.order[0], 'S01');
for (const [label, path] of [
  ...navigation.nav,
  ...navigation.serviceLinks,
  ...navigation.companyLinks,
]) {
  assert.ok(label && /^\/(?:#s\d\d|blog\/sklad-kazan|[a-z-]+)$/.test(path), path);
  if (path.includes('#')) assert.ok(site.order.includes(path.slice(2).toUpperCase()));
}
assert.equal(new Set(operations.map((r) => r.id)).size, 72);
const base = {
  scheme: 'FBS',
  items: '',
  weekly: '999',
  size: 'Средний',
  rows: [{ id: 'volume', quantity: '100', liters: '0.5' }],
};
for (const [weekly, price] of [
  [999, 20],
  [1000, 19],
  [3000, 19],
  [3001, 18],
  [6000, 18],
  [6001, 17],
  [10000, 17],
  [10001, 16],
])
  assert.equal(calculate({ ...base, weekly: String(weekly) }).perItem, price);
for (const [liters, price] of [
  [0.5, 20],
  [0.501, 30],
  [1, 30],
  [1.001, 40],
  [5, 40],
  [5.01, 50],
  [15, 50],
  [15.01, 100],
  [30, 100],
  [30.001, 250],
  [100, 250],
  [101, null],
])
  assert.equal(
    calculate({ ...base, rows: [{ ...base.rows[0], liters: String(liters) }] }).perItem,
    price,
  );
const mixed = {
  ...base,
  weekly: '1000',
  rows: [
    ...base.rows,
    { id: 'volume', length: '20', width: '10', height: '5', quantity: '10', stock: '100', days: '30' },
  ],
};
assert.equal(calculate(mixed).total, 1900 + 285 + 180);
assert.match(estimateText(mixed, calculate(mixed)), /Скидка 5%/);
assert.equal(calculate({ ...base, weekly: '-1' }).valid, false);
const fbo = {
  ...base,
  scheme: 'FBO',
  items: '100',
  rows: [
    { id: 'X16', quantity: '100' },
    { id: 'X5', quantity: '1.5', days: '2' },
    { id: 'X79', quantity: '1' },
  ],
};
for (const [size, factor] of [
  ['Мелкий', 0.7],
  ['Средний', 1],
  ['Крупный', 2],
])
  assert.equal(calculate({ ...fbo, size }).total, 400 * factor + 180 + 1250);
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
console.log('Config, 72 operations, tier boundaries, weekly volumes, comparison OK');
