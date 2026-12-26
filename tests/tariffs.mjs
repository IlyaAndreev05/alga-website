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
assert.equal(new Set(tariffs.operations.map((r) => r.id)).size, 82);
assert.equal(tariffs.operations.length, 82);
for (const op of tariffs.operations) assert.ok(op.name && op.group && op.unit && op.price > 0);
const dims = { length: '20', width: '10', height: '5' };
const item = (id, n, fields = {}) => ({ id, quantity: String(n), ...fields });
const run = (rows, weekly = 2300, extra = false) =>
  calculate({ rows, weekly: String(weekly), items: '', extra });
const fbs = item('volume', 10000, dims);
const result = run([
  fbs,
  item('stock', 5000, { ...dims, days: '30' }),
  item('X10', 5),
  item('X48', 2000),
]);
assert.equal(result.total, 324250);
assert.equal(result.perItem, 32.43);
assert.deepEqual(
  result.lines.map((l) => l.amount),
  [285000, 9000, 2250, 28000],
);
assert.equal(result.lines[0].saving, 15000);
assert.match(estimateText({ scheme: 'FBS' }, result), /32,43/);
assert.equal(run([item('X5', 20, { days: '30' })]).total, 36000);
assert.equal(run([item('P7', 20000, { days: '30' })]).total, 36000);
assert.equal(run([item('X16', 5000)]).total, 20000);
assert.equal(run([item('X10', 10), item('X9', 10)]).total, 9000);
assert.equal(run([item('X81', 4)]).total, 20000);
assert.equal(run([item('X23', 2000)]).total, 10000);
assert.equal(run([item('X81', 15)]).valid, false);
assert.equal(run([item('X16', 10, { size: 'Мелкий' }), item('X81', 1)], 0, true).total, 5026.6);
for (const [n, pct] of [
  [0, 0],
  [999, 0],
  [1000, 5],
  [3000, 5],
  [3001, 10],
  [6000, 10],
  [6001, 15],
  [10000, 15],
  [10001, 20],
])
  assert.equal(run([fbs], n).lines[0].discount, pct);
const prices = [20, 30, 40, 50, 100, 250, null];
for (const [i, max] of [0.5, 1, 5, 15, 30, 100].entries()) {
  for (const delta of [-0.001, 0, 0.001])
    assert.equal(
      run([{ ...fbs, width: '100', length: '10', height: String(max + delta) }]).lines[0].rate,
      prices[i + Number(delta > 0)],
    );
}
for (const [weight, rate] of [
  ['0.5', 25],
  ['0.501', 35],
  ['2.1', 45],
  ['5.1', null],
])
  assert.equal(run([item('dimensions', 1, { ...dims, length: '15', weight })]).total, rate);
for (const quantity of ['', '-1', '1e2', '1.2', 'x', '0'])
  assert.equal(run([{ ...fbs, quantity }]).valid, false);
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
console.log('Config, 82 operations, tier boundaries, weekly volumes, comparison OK');
