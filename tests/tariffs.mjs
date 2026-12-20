import assert from 'node:assert/strict';
import { quote, quoteErrors, rates, tiers, litersOf, storageRate, lookup } from '../lib/quote.ts';

const input = {
  qty: '300',
  mode: 'FBO',
  selection: { 44: {}, 16: {} },
  volume: '1',
  days: '0',
  stock: '300',
  incoming: '1',
};
const run = (args) => quote({ ...input, ...args });
const fbs = (args) => run({ mode: 'FBS', ...args });
const round = (n) => Math.round(n * 100) / 100;
const packing = lookup(44).price * lookup(44).factor + lookup(16).price * lookup(16).factor;
assert.equal(run({}).total, round(300 * packing));
assert.equal(
  run({ selection: { 44: {}, 16: {}, 82: { count: '2' } } }).total,
  round(300 * packing + 2 * lookup(82).price),
);
assert.equal(
  run({ selection: { 15: { factor: 0.7 }, 16: {}, 79: { count: '3' } } }).total,
  round(300 * (lookup(15).price * 0.7 + lookup(16).price * lookup(16).factor) + 3 * lookup(79).price),
);
assert.equal(run({ selection: { 5: {} }, incoming: '1,5' }).total, round(1.5 * lookup(5).price));
assert.equal(rates.length, 75);
assert.equal(new Set(rates.map((r) => r.id)).size, 75);
for (const r of rates) {
  assert.ok(r.price > 0);
  const val = run({ qty: '1', selection: { [r.id]: {} } });
  if (r.id >= 39 && r.id <= 41) assert.ok(val.error, 'Старая ставка FBS не участвует в смете');
  else assert.equal(val.total, round(r.price * (r.factor ?? 1)), r.name);
}
assert.equal(tiers.length, 6);
assert.ok(storageRate > 0);
for (const [i, t] of tiers.entries()) {
  assert.ok(t.price > 0 && t.max > (tiers[i - 1]?.max ?? 0));
  for (const d of [-0.0001, 0, 0.0001]) {
    const volume = (t.max + d).toFixed(4);
    const r = fbs({ volume });
    const expected = tiers[i + Number(d > 0)];
    if (expected) assert.equal(r.perItem, expected.price, volume);
    else assert.ok(r.error);
  }
}
assert.equal(litersOf(['20', '10', '5']), 1);
assert.equal(litersOf(['2,5', '20', '10']), 0.5);
for (const dimension of ['', '0', '-1', '1e2', '1.2.3', '1abc']) {
  assert.ok(fbs({ dimensions: ['20', '10', dimension] }).error);
}
assert.ok(fbs({ dimensions: ['101', '100', '10'] }).error);
for (const volume of ['101', '0', '-1', '1e2', '0,00001', 'x', '']) assert.ok(fbs({ volume }).error);
assert.equal(
  fbs({ dimensions: ['10', '10', '5'], days: '10', stock: '120' }).total,
  300 * tiers[0].price + round(120 * 0.5 * 10 * storageRate),
);
assert.ok(fbs({ days: '1', stock: '' }).error);
assert.ok(fbs({ days: '-1' }).error);
// До согласования ни одна из двух шкал не меняет цену за единицу.
for (const threshold of [100, 500, 1000, 3001, 6001, 10001]) {
  for (const d of [-1, 0, 1])
    assert.equal(fbs({ qty: String(threshold + d), volume: '0,5' }).perItem, tiers[0].price);
}
for (const qty of ['', '-1', '1.2', '1000000', 'abc', '0']) assert.ok(run({ qty }).error);
assert.ok(run({ selection: {} }).error);
for (const id of [81, 83, 85, 87]) {
  const limit = id === 85 ? 8 : 14;
  for (const d of [-1, 0, 1])
    assert.equal(Boolean(run({ selection: { [id]: { count: String(limit + d) } } }).error), d > 0);
}
assert.deepEqual(
  quoteErrors({ ...input, qty: '', incoming: '', selection: { 81: { count: '15' }, 82: { count: '' } } }).map(
    (x) => x.id,
  ),
  ['qty', 'incoming', 'rate-81', 'rate-82'],
);
console.log('Проверено 75 строк прайса, 6 диапазонов FBS, соседние пороги, хранение и доставка');
