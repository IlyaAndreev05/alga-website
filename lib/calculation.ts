import { calculator as t } from '../config/calculator.ts';

export type Scheme = 'FBO' | 'FBS';
export type CalculationInput = {
  scheme: Scheme;
  quantity: string;
  incoming: string;
  length: string;
  width: string;
  height: string;
  stock: string;
  days: string;
  weekly: string;
  operations: Record<string, string>;
};
export type WarehouseInput = Record<keyof typeof t.warehouse.fields, string>;

type Tariffs = {
  tiers: readonly { id: string; max: number; price: number }[];
  storage: number | null;
  operations: readonly { id: string; group: string; name: string; unit: string; price: number | null }[];
};
type Metric = { label: string; value: string };
type Line = {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  rate: number | null;
  amount: number | null;
};
export type CalculationResult = {
  valid: boolean;
  errors: Record<string, string>;
  metrics: Metric[];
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
function knownRate(value: number | null | undefined): number | null {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : null;
}
function calculateAmount(quantity: number, rate: number | null): number | null {
  if (rate === null) return null;
  const amount = quantity * rate;
  if (!Number.isFinite(amount) || amount <= 0 || amount > Number.MAX_SAFE_INTEGER / 100) return null;
  return amount;
}
function measure(value: number, unit: string): string {
  return t.lineQuantity(formatNumber(value), unit);
}

export function calculate(input: CalculationInput, tariffs: Tariffs): CalculationResult {
  const errors: Record<string, string> = {};
  const metrics: Metric[] = [];
  const lines: Line[] = [];
  const notes: string[] = [];
  const invalid = (): CalculationResult => ({
    valid: false,
    errors,
    metrics: [],
    lines: [],
    notes: [],
    total: null,
    knownSubtotal: null,
    perItem: null,
  });
  const quantity = parseValue(input.quantity, 0, 1_000_000_000);
  if (quantity === null) errors.quantity = t.errors.integer(t.fields.quantity);
  const selectedOperations: { operation: Tariffs['operations'][number]; quantity: number }[] = [];
  for (const operation of tariffs.operations) {
    if (!Object.prototype.hasOwnProperty.call(input.operations, operation.id)) continue;
    const value = parseValue(
      input.operations[operation.id] ?? '',
      /^(шт|кор|пал|мест)(\.|о)?$/.test(operation.unit) ? 0 : 6,
      1_000_000_000,
    );
    if (value === null)
      errors[`op-${operation.id}`] = t.errors.positive(
        t.operationQuantity(operation.name, operation.unit),
      );
    else selectedOperations.push({ operation, quantity: value });
  }
  const metric = (label: string, value: string) => metrics.push({ label, value });
  const addLine = (
    id: string,
    name: string,
    count: number,
    unit: string,
    price: number | null | undefined,
  ) => {
    const rate = knownRate(price);
    lines.push({ id, name, quantity: count, unit, rate, amount: calculateAmount(count, rate) });
  };
  if (input.scheme === 'FBO') {
    const incoming = parseValue(input.incoming, 6, 1_000_000_000);
    if (incoming === null) errors.incoming = t.errors.positive(t.fields.incoming);
    if (quantity === null || incoming === null || Object.keys(errors).length) return invalid();
    metric(t.metrics.items, measure(quantity, t.units.items));
    metric(t.metrics.incoming, measure(incoming, t.units.cubic));
    metric(t.metrics.perUnit, measure((incoming * 1000) / quantity, t.units.liters));
    if (!selectedOperations.length && tariffs.operations.length) notes.push(t.notes.noOperations);
  } else {
    const dimensions = (['length', 'width', 'height'] as const).map((key) => {
      const value = parseValue(input[key], 3, 100_000);
      if (value === null) errors[key] = t.errors.dimension(t.fields[key]);
      return value;
    });
    const stock = parseValue(input.stock, 0, 1_000_000_000, true);
    if (stock === null) errors.stock = t.errors.stock(t.fields.stock);
    const days = parseValue(input.days, 0, 36500);
    const weekly = parseValue(input.weekly, 0, 1_000_000_000);
    if (weekly === null) errors.weekly = t.errors.integer(t.fields.weekly);
    if (stock && days === null) errors.days = t.errors.integer(t.fields.days);
    if (weekly === null || quantity === null || stock === null || Object.keys(errors).length)
      return invalid();
    const [length, width, height] = dimensions;
    if (length == null || width == null || height == null) return invalid();
    const volume = Number(((length * width * height) / 1000).toPrecision(15));
    const storedVolume = volume * stock;
    const literDays = storedVolume * (days ?? 0);
    const tier = [...tariffs.tiers]
      .filter((item) => Number.isFinite(item.max) && item.max > 0)
      .sort((a, b) => a.max - b.max)
      .find((item) => volume <= item.max);
    metric(t.metrics.weekly, measure(weekly, t.units.items));
    metric(t.metrics.items, measure(quantity, t.units.items));
    metric(
      t.metrics.dimensions,
      `${[length, width, height].map(formatNumber).join(t.text.dimensionSeparator)} ${t.units.cm}`,
    );
    metric(t.metrics.perUnit, measure(volume, t.units.liters));
    metric(t.metrics.weeklyVolume, measure(volume * quantity, t.units.liters));
    metric(t.metrics.stock, measure(stock, t.units.items));
    metric(t.metrics.storedVolume, measure(storedVolume, t.units.liters));
    metric(t.metrics.literDays, measure(literDays, t.units.literDays));
    if (tier) metric(t.metrics.tier, tier.id);
    addLine('base-processing', t.processing, quantity, t.units.items, tier?.price);
    notes.push(t.notes.discount);
    if (!tier && (volume > 100 || tariffs.tiers.length > 0)) notes.push(t.notes.noTier);
    if (stock > 0) {
      addLine('base-storage', t.storage, literDays, t.units.literDays, tariffs.storage);
      if (knownRate(tariffs.storage) === null) notes.push(t.notes.stock);
    }
  }
  for (const { operation, quantity: count } of selectedOperations) {
    addLine(`operation-${operation.id}`, operation.name, count, operation.unit, operation.price);
  }
  if (quantity === null) return invalid();
  const known = lines.filter((line) => line.amount !== null);
  const sum = known.reduce((accumulator, line) => accumulator + (line.amount ?? 0), 0);
  const knownSubtotal = known.length && sum > 0 && sum <= Number.MAX_SAFE_INTEGER / 100 ? sum : null;
  const total = lines.length > 0 && known.length === lines.length ? knownSubtotal : null;
  if (lines.length > 0 && total === null) notes.push(t.notes.unknown);
  return {
    valid: true,
    errors,
    metrics,
    lines,
    notes,
    total,
    knownSubtotal,
    perItem: total === null ? null : total / quantity,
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
        pair(line.name, measure(line.quantity, line.unit)),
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
