import { sizes, discounts, storage } from '../config/fbs.ts';
import { operations, factors } from '../config/tariffs.ts';
import { calculator as t } from '../config/calculator.ts';

export type Scheme = 'FBO' | 'FBS';
export type ServiceRow = {
  id: string;
  quantity: string;
  length?: string;
  width?: string;
  height?: string;
  liters?: string;
  stock?: string;
  days?: string;
  size?: string;
};
export type CalculationInput = {
  scheme: Scheme;
  rows: ServiceRow[];
  weekly: string;
  size: string;
  items: string;
};
export type WarehouseInput = Record<keyof typeof t.warehouse.fields, string>;
type Line = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  rate: number | null;
  amount: number | null;
  factor: number;
  discount: number;
  saving: number;
  detail: string;
};
export type CalculationResult = {
  valid: boolean;
  errors: Record<string, string>;
  metrics: { label: string; value: string }[];
  lines: Line[];
  notes: string[];
  total: number | null;
  knownSubtotal: number | null;
  perItem: number | null;
};
const numberFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 });
const moneyFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});
export function formatNumber(value: number): string {
  return value > 0 && value < 0.000001 ? t.text.lessThanUnit : numberFormat.format(value);
}
export function formatMoney(value: number): string {
  return value > 0 && value < 0.01 ? t.text.lessThanCent : moneyFormat.format(value);
}

function parseValue(raw: string, decimals: number, maximum: number, allowZero = false): number | null {
  const normalized = raw.trim().replace(',', '.');
  const pattern = decimals === 0 ? /^\d+$/ : new RegExp(`^\\d+(?:\\.\\d{1,${decimals}})?$`);
  if (!pattern.test(normalized)) return null;
  const value = Number(normalized);
  if (!Number.isFinite(value) || value > maximum || value < 0 || (!allowZero && value === 0))
    return null;
  return value;
}
export const tiers = sizes;
export function calculate(input: CalculationInput): CalculationResult {
  const errors: Record<string, string> = {};
  const lines: Line[] = [];
  const metrics: CalculationResult['metrics'] = [];
  function read(key: string, raw = '', decimal = false, zero = false) {
    const n = parseValue(raw, decimal ? 6 : 0, 100000000, zero);
    if (n === null)
      errors[key] = decimal
        ? 'Укажите положительное число до 100 млн (до 6 знаков после запятой)'
        : zero
          ? 'Укажите целое число от 0 до 100 млн'
          : 'Укажите целое число от 1 до 100 млн';
    return n ?? 0;
  }
  const fbs = input.scheme === 'FBS';
  const weekly = fbs ? read('weekly', input.weekly, false, true) : 0;
  const percent = discounts.findLast((d) => weekly >= d.min)?.percent ?? 0;
  if (fbs) metrics.push({ label: t.metrics.weekly, value: formatNumber(weekly) });
  else metrics.push({ label: 'Габарит товара', value: input.size });
  let count = fbs ? 0 : read('items', input.items);
  function add(
    i: number,
    id: string,
    name: string,
    quantity: number,
    unit: string,
    rate: number | null,
    detail: string,
    factor = 1,
    discount = 0,
  ) {
    const cents = Math.round(quantity * (rate ?? 0) * factor * 100 + 1e-7);
    const saving = Math.round((cents * discount) / 100);
    if (!Number.isSafeInteger(cents)) errors[i + '-quantity'] = 'Слишком большой объём';
    lines.push({
      id,
      name,
      quantity,
      unit,
      rate,
      detail,
      factor,
      discount,
      saving: saving / 100,
      amount: rate === null ? null : (cents - saving) / 100,
    });
  }
  input.rows.forEach((row, i) => {
    const field = (k: keyof ServiceRow, decimal = false, zero = false) =>
      read(i + '-' + k, row[k], decimal, zero);
    if (fbs) {
      const quantity = field('quantity');
      count += quantity;
      const liters =
        row.liters !== undefined
          ? field('liters', true)
          : Number(
              ((field('length', true) * field('width', true) * field('height', true)) / 1000).toFixed(
                12,
              ),
            );
      const tier = sizes.find((s) => liters <= s.max);
      const detail = formatNumber(liters) + ' л';
      add(
        i,
        'volume',
        'Товар ' + (i + 1) + ' · FBS ' + (tier?.name ?? 'свыше 100 л'),
        quantity,
        'шт.',
        tier?.price ?? null,
        detail,
        1,
        percent,
      );
      const stock = row.stock ? field('stock', false, true) : 0;
      if (stock) {
        const days = field('days');
        if (days > 31) errors[i + '-days'] = 'До 31 суток за месяц';
        add(
          i,
          'stock',
          'Хранение · товар ' + (i + 1),
          Number((liters * stock * days).toFixed(12)),
          'л·сут',
          storage,
          `${detail} × ${stock} шт. × ${days} сут.`,
        );
      }
    } else {
      const op = operations.find((o) => o.id === row.id);
      if (!op) {
        errors[i + '-quantity'] = 'Выберите услугу';
        return;
      }
      const store = op.group === 'Хранение';
      const quantity = field('quantity', store || op.unit.includes('м³'));
      const days = store ? field('days') : 1;
      const limit = op.id === 'X85' ? 8 : ['X81', 'X83', 'X87'].includes(op.id) ? 14 : null;
      if (limit && quantity > limit)
        errors[i + '-quantity'] = `До ${limit} паллет за рейс. Добавьте отдельный рейс.`;
      add(
        i,
        op.id,
        op.name,
        quantity * days,
        store ? 'м³·сут' : op.unit,
        op.price,
        store ? `${quantity} м³ × ${days} сут.` : '',
        op.adjustable ? factors[input.size] : 1,
      );
    }
  });
  if (count) metrics.push({ label: t.metrics.items, value: formatNumber(count) });
  const valid = lines.length > 0 && !Object.keys(errors).length;
  const knownSubtotal = valid
    ? Math.round(lines.reduce((sum, l) => sum + (l.amount ?? 0), 0) * 100) / 100
    : null;
  const total = lines.every((l) => l.amount !== null) ? knownSubtotal : null;
  return {
    valid,
    errors,
    lines,
    metrics,
    total,
    knownSubtotal,
    perItem: total !== null && count ? Math.round((total * 100) / count) / 100 : null,
    notes: valid && total === null ? ['Габариты вне прайса. Стоимость сборки согласуем отдельно.'] : [],
  };
}
export function estimateText(input: CalculationInput, result: CalculationResult): string {
  if (!result.valid) return '';
  const pair = (label: string, value: string) => `${label}${t.text.separator}${value}`;
  const rows = [
    t.text.heading,
    pair(t.scheme, t.schemes[input.scheme].name),
    '',
    t.text.parameters,
    ...result.metrics.map(({ label, value }) => pair(label, value)),
  ];
  if (result.lines.length) {
    rows.push('', t.text.services);
    for (const line of result.lines) {
      rows.push(
        pair(line.name, formatNumber(line.quantity) + ' ' + line.unit),
        ...(line.detail ? [line.detail] : []),
        ...(line.factor !== 1 ? ['Коэффициент × ' + formatNumber(line.factor)] : []),
        ...(line.discount ? ['Скидка ' + line.discount + '% (−' + formatMoney(line.saving) + ')'] : []),
        pair(t.text.rate, line.rate === null ? t.unknown : formatMoney(line.rate)),
        pair(t.text.amount, line.amount === null ? t.unknown : formatMoney(line.amount)),
      );
    }
  }
  rows.push('');
  if (result.total === null && result.knownSubtotal !== null)
    rows.push(pair(t.knownSubtotal, formatMoney(result.knownSubtotal)));
  if (result.perItem !== null) rows.push(pair(t.perItem, formatMoney(result.perItem)));
  rows.push(
    pair(
      input.scheme === 'FBS' ? t.weekTotal : t.total,
      result.total === null ? t.individual : formatMoney(result.total),
    ),
    '',
    ...result.notes,
    t.estimate,
  );
  return rows.join('\r\n');
}

export function compareCosts(input: WarehouseInput): {
  errors: Record<string, string>;
  own: number | null;
  outsource: number | null;
} {
  const errors: Record<string, string> = {};
  const values: Partial<Record<keyof WarehouseInput, number>> = {};
  const keys = Object.keys(t.warehouse.fields) as (keyof WarehouseInput)[];
  for (const key of keys) {
    const raw = input[key].trim();
    if (!raw) continue;
    const required = key === 'fulfillment';
    const value = parseValue(raw, 2, 1_000_000_000, !required);
    if (value === null)
      errors[key] = required
        ? t.errors.requiredMoney(t.warehouse.fields[key])
        : t.errors.money(t.warehouse.fields[key]);
    else values[key] = Math.round(value * 100);
  }
  const ownKeys = ['rent', 'payroll', 'equipment', 'materials', 'other'] as const;
  const ownCents = ownKeys.reduce((sum, key) => sum + (values[key] ?? 0), 0);
  if (Object.keys(errors).length || ownCents <= 0 || values.fulfillment === undefined)
    return { errors, own: null, outsource: null };
  return { errors, own: ownCents / 100, outsource: (values.fulfillment + (values.extra ?? 0)) / 100 };
}
