import { tariffs } from '../config/tariffs.ts';
import { calculator as t } from '../config/calculator.ts';

export type Scheme = 'FBO' | 'FBS';
export type ServiceRow = {
  id: string;
  quantity: string;
  length?: string;
  width?: string;
  height?: string;
  weight?: string;
  days?: string;
  size?: string;
};
export type CalculationInput = {
  scheme: Scheme;
  rows: ServiceRow[];
  weekly: string;
  extra: boolean;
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
const byId = new Map(tariffs.operations.map((op) => [op.id, op]));
export const tiers = [0.5, 1, 5, 15, 30, 100].map((max, i) => ({ ...byId.get('P' + (i + 1))!, max }));
const bounds = [
  [30, 0.5],
  [50, 2],
  [60, 5],
];
export const services = [
  { id: 'volume', name: 'Сборка FBS по объёму', group: 'По объёму FBS', unit: 'шт.', description: '' },
  {
    id: 'dimensions',
    name: 'Сборка FBS по габаритам и весу',
    group: 'По габаритам',
    unit: 'шт.',
    description: '',
  },
  {
    id: 'stock',
    name: 'Хранение по остатку в штуках',
    group: 'Литр в сутки',
    unit: 'шт.',
    description: '',
  },
  ...tariffs.operations.filter(
    (op) => !tiers.some((tier) => tier.id === op.id) && op.group !== 'По габаритам',
  ),
];
export const isFbs = (id: string) => id === 'volume' || id === 'dimensions';
export const adjustable = (id: string) => id.startsWith('X') && Number(id.slice(1)) <= 66;
export function calculate(input: CalculationInput, settings = tariffs): CalculationResult {
  const rates = new Map(settings.operations.map((op) => [op.id, op]));
  const errors: Record<string, string> = {};
  const metrics: CalculationResult['metrics'] = [];
  const read = (key: string, raw = '', decimal = false, zero = false) => {
    const n = parseValue(raw, decimal ? 3 : 0, 100000000, zero);
    if (n === null)
      errors[key] = decimal
        ? 'Введите число больше нуля, до трёх знаков после запятой'
        : 'Введите целое число ' + (zero ? 'от 0' : 'от 1') + ' до 100 000 000';
    return n ?? 0;
  };
  const volume = input.rows.some((r) => r.id === 'volume');
  const weekly = volume ? read('weekly', input.weekly, false, true) : 0;
  const percent = settings.discounts.filter((d) => weekly >= d.min).at(-1)?.percent ?? 0;
  if (volume) metrics.push({ label: t.metrics.weekly, value: formatNumber(weekly) });
  let shipments = 0;
  const lines = input.rows.map((row, i): Line => {
    const { id } = row;
    const service = services.find((s) => s.id === id);
    if (!service) throw new Error('Unknown service ' + id);
    const field = (k: keyof ServiceRow, decimal = false) => read(i + '-' + k, row[k], decimal);
    let quantity = field('quantity', id === 'X5' || id === 'X7' || id === 'P7');
    let op = rates.get(id);
    let detail = '';
    if (isFbs(id)) shipments += quantity;
    if (isFbs(id) || id === 'stock') {
      const a = field('length', true),
        b = field('width', true),
        c = field('height', true);
      const liters = Number(((a * b * c) / 1000).toFixed(12));
      detail = [a, b, c].map(formatNumber).join(' × ') + ' см';
      if (id === 'dimensions') {
        const weight = field('weight', true);
        const sum = Number((a + b + c).toFixed(3));
        const index = bounds.findIndex(([cm, kg]) => sum <= cm && weight <= kg);
        op = rates.get('X' + (39 + index));
        detail += ' · ' + formatNumber(sum) + ' см · ' + formatNumber(weight) + ' кг';
      } else {
        detail += ' · ' + formatNumber(liters) + ' л';
        if (id === 'volume') {
          const tier = tiers.find((tier) => liters <= tier.max);
          op = tier ? rates.get(tier.id) : undefined;
        } else {
          op = rates.get('P7');
          detail += ' × ' + formatNumber(quantity) + ' шт.';
          quantity *= liters;
        }
      }
    }
    if (['stock', 'P7', 'X5'].includes(id)) {
      const days = field('days');
      detail =
        (detail || formatNumber(quantity) + (id === 'X5' ? ' м³' : ' л')) + ' × ' + days + ' сут.';
      quantity = Number((quantity * days).toFixed(12));
    }
    const limit = id === 'X85' ? 8 : ['X81', 'X83', 'X87'].includes(id) ? 14 : null;
    if (limit && quantity > limit)
      errors[i + '-quantity'] = 'До ' + limit + ' паллет за рейс. Добавьте отдельный рейс.';
    const factor = adjustable(op?.id ?? '')
      ? (settings.factors.find((f) => f.name === row.size)?.value ?? 1)
      : 1;
    const discount =
      id === 'volume' ? percent : input.extra && adjustable(op?.id ?? '') ? settings.extra : 0;
    const rate = op?.price ?? null;
    const cents = Math.round(quantity * (rate ?? 0) * factor * 100 + 1e-7);
    if (!Number.isSafeInteger(cents)) errors[i + '-quantity'] = 'Слишком большой объём';
    const saving = Math.round((cents * discount) / 100);
    const name = [service.name, id === 'volume' ? op?.name : op?.description]
      .filter(Boolean)
      .join(' · ');
    return {
      id: op?.id ?? id,
      name,
      quantity,
      unit: op?.unit ?? service.unit,
      rate,
      detail,
      factor,
      discount,
      saving: saving / 100,
      amount: rate === null ? null : (cents - saving) / 100,
    };
  });
  const count = shipments || (input.items ? read('items', input.items) : 0);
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
        'Коэффициент × ' +
          formatNumber(line.factor) +
          ' · Скидка ' +
          line.discount +
          '% (−' +
          formatMoney(line.saving) +
          ')',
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
