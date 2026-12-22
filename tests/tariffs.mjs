import assert from 'node:assert/strict';
import { parseTask, quote, rates } from '../lib/quote.ts';
const input = {
  qty: '300',
  mode: 'FBO',
  selection: { 44: {}, 16: {} },
  volume: '1',
  days: '0',
  discount: 0,
  bySize: false,
  size: 40,
};
const run = (args) => quote({ ...input, ...args });
assert.equal(run({}).total, 5100);
assert.equal(run({ selection: { 44: {}, 16: {}, 82: { count: '2' } } }).total, 6700);
assert.equal(run({ selection: { 15: { factor: 0.7 }, 16: {}, 79: { count: '3' } } }).total, 6000);
assert.equal(run({ selection: { 5: { count: '1,5' } } }).total, 90);
assert.equal(rates.length, 75);
for (const r of rates) {
  const fbs = r.id >= 39 && r.id <= 41;
  const val = run({
    qty: '1',
    mode: fbs ? 'FBS' : 'FBO',
    bySize: fbs,
    size: r.id,
    selection: { [r.id]: {} },
  });
  assert.equal(val.total, Number((r.price * (r.factor ?? 1)).toFixed(2)), r.name);
}
for (const [volume, expected] of [
  ['0,5', 20],
  ['0.5001', 30],
  ['1', 30],
  ['1.01', 40],
  ['5', 40],
  ['5,1', 50],
  ['15', 50],
  ['15.01', 100],
  ['30', 100],
  ['30.5', 250],
  ['100', 250],
]) {
  const r = run({ mode: 'FBS', volume });
  assert.equal(r.perItem, expected);
}
for (const volume of ['101', '0', '-1', '1e2', '0,00001', 'x', ''])
  assert.ok(run({ mode: 'FBS', volume }).error);
assert.equal(run({ mode: 'FBS', volume: '0,5', days: '10', discount: 5 }).total, 5790);
assert.equal(run({ mode: 'FBS', volume: '0,5', qty: '10001' }).total, 200020);
assert.equal(run({ mode: 'FBS', bySize: true, size: 39 }).perItem, 17.5);
for (const qty of ['', '-1', '1.2', '1000000', 'abc', '0']) assert.ok(run({ qty }).error);
assert.ok(run({ selection: {} }).error);
assert.ok(run({ selection: { 81: { count: '15' } } }).error);
assert.equal(run({ ...parseTask('Упаковать 300 футболок для Ozon и наклеить этикетки') }).total, 5100);
assert.equal(run({ ...parseTask('FBS 200 шт 0,5 л 10 суток') }).total, 4060);
assert.equal(run({ ...parseTask('Упаковать 300 носков без маркировки') }).total, 3900);
assert.equal(run({ ...parseTask('FBS 500 шт 700 мл 10 суток') }).total, 15210);
assert.equal(parseTask('FBS 10 л на 5 дней').qty, '');
assert.equal(parseTask('FBS 100 штук на 5 дней').volume, '');
assert.equal(parseTask('Принять контейнеры, 200 шт.').selection[15] !== undefined, true);
assert.equal(parseTask('FBS 50 шт. 20×10×5 см').volume, '1');
assert.equal(parseTask('FBS 50 шт. 200 x 100 x 50 мм').volume, '1');
assert.equal(parseTask('FBS 50 шт. 20×10×5').volume, '');
assert.equal(parseTask('FBS 50 шт. 20×10×5 см и 22×10×5 см').volume, '');
assert.equal(run({ ...parseTask('FBS 50 шт. 20×10×5 см на 5 дней') }).total, 1515);
console.log('75 позиций, 6 диапазонов FBS, логистика, хранение и скидки проверены');
