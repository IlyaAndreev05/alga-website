import { quoteText as copies } from '../config/pricesCopy.ts';
import { catalog, tiers, sizes, storageRate } from '../config/prices.ts';
export { tiers, sizes, storageRate };
export const groups = Array.from(new Set(catalog.filter(([id]) => id < 39 || id > 41).map((row) => row[1])));
export const rates = catalog.map(([id, group, name, unit, price, factor]) => ({
  id,
  group,
  name,
  unit,
  price,
  factor,
}));
export const lookup = (id: number) => rates.find((r) => r.id === id)!;
export const valueOf = (raw: string) => Number(raw.trim().replace(',', '.'));
export const integer = (raw: string) => /^\d{1,6}$/.test(raw) && Number(raw) > 0;
export const decimal = (raw: string) => /^\d{1,6}([.,]\d{1,4})?$/.test(raw) && valueOf(raw) > 0;
const round = (num: number) => Math.round((num + Number.EPSILON) * 100) / 100;
export const money = (num: number) => num.toLocaleString('ru-RU', { maximumFractionDigits: 2 }) + ' ₽';
export type Edit = { count?: string; factor?: number };
export type Selection = Record<number, Edit>;
export type Input = {
  qty: string;
  mode: 'FBO' | 'FBS';
  selection: Selection;
  volume: string;
  days: string;
  stock?: string;
  incoming?: string;
  dimensions?: string[];
};
type Line = { label: string; detail: string; amount: number };
export const litersOf = (sides: string[]) =>
  sides.length === 3 && sides.every(decimal)
    ? Number((sides.reduce((n, side) => n * valueOf(side), 1) / 1000).toPrecision(14))
    : 0;
export function quote(input: Input) {
  const { qty, mode, volume, days, selection, stock, incoming, dimensions } = input;
  const lines: Line[] = [];
  const fail = (error: string) => ({ lines: [] as Line[], total: 0, perItem: 0, error });
  if (!integer(qty)) return fail(copies.qty);
  const q = Number(qty);
  function add(label: string, detail: string, amount: number) {
    lines.push({ label, detail, amount: round(amount) });
  }
  if (mode === 'FBS') {
    const liters = dimensions ? litersOf(dimensions) : decimal(volume) ? valueOf(volume) : 0;
    if (!liters) return fail(dimensions ? copies.sides : copies.volume);
    const tier = tiers.find((t) => liters <= t.max);
    if (!tier) return fail(copies.large);

    if (!/^\d{1,4}$/.test(days)) return fail(copies.days);
    add(copies.work + ' · ' + tier.id, q + ' × ' + money(tier.price), q * tier.price);
    if (Number(days) > 0 && !integer(stock ?? '')) return fail(copies.stock);
    if (Number(days) > 0)
      add(
        copies.storage,
        stock + ' × ' + String(liters).replace('.', ',') + ' л × ' + days + ' сут. × ' + money(storageRate),
        Number(stock) * liters * Number(days) * storageRate,
      );
  } else {
    if (incoming !== undefined && !decimal(incoming)) return fail(copies.incoming);
    const ids = Object.keys(selection).map(Number);
    if (!ids.length) return fail(copies.empty);
    for (const id of ids) {
      const row = lookup(id);
      if (!row || (id >= 39 && id <= 41)) return fail(copies.size);
      const edit = selection[id];
      const raw = edit.count ?? (row.unit === 'шт.' ? qty : row.unit === 'м³' ? (incoming ?? '1') : '1');
      const count = valueOf(raw);
      const k = edit.factor ?? row.factor ?? 1;
      if (
        !(row.unit === 'м³' ? decimal(raw) : integer(raw)) ||
        !sizes.some((s) => s.value === k) ||
        (!row.factor && k !== 1)
      )
        return fail(copies.count + ' · ' + row.name);
      if (([81, 83, 87].includes(id) && count > 14) || (id === 85 && count > 8)) return fail(copies.shipping);
      const amount = round(row.price * k * count);
      add(
        row.name,
        raw + ' ' + row.unit + ' × ' + money(row.price) + (k === 1 ? '' : ' × ' + k.toLocaleString('ru-RU')),
        amount,
      );
    }
  }
  const total = round(lines.reduce((sum, l) => sum + l.amount, 0));
  return { lines, total, perItem: round(total / q), error: '' };
}

// Validation is shared with the receipt. Each invalid line links back to the corresponding control.
export function quoteErrors(form: Input) {
  const { qty, mode, dimensions, volume, days, stock, incoming, selection } = form;
  const errors: { id: string; msg: string }[] = [];
  const add = (id: string, msg: string) => errors.push({ id, msg });
  if (!integer(qty)) add('qty', copies.qty);
  if (mode === 'FBS') {
    if (dimensions)
      dimensions.forEach((v, i) => {
        if (!decimal(v)) add('side' + i, ['Длина', 'Ширина', 'Высота'][i] + '. ' + copies.sides);
      });
    else if (!decimal(volume)) add('volume', copies.volume);
    if ((dimensions ? litersOf(dimensions) : valueOf(volume)) > tiers[tiers.length - 1].max)
      add(dimensions ? 'side0' : 'volume', copies.large);
    if (!/^\d{1,4}$/.test(days)) add('days', copies.days);
    if (Number(days) > 0 && !integer(stock ?? '')) add('stock', copies.stock);
  } else {
    if (incoming !== undefined && !decimal(incoming)) add('incoming', copies.incoming);
    if (!Object.keys(selection).length) add('selection', copies.empty);
    for (const [id, edit] of Object.entries(selection)) {
      const { error } = quote({ ...form, qty: '1', incoming: '1', selection: { [+id]: edit } });
      if (error) add('rate-' + id, error);
    }
  }
  return errors;
}
