import { tariffs, type Tariffs } from '@/config/tariffs';

export const tariffSchema = tariffs.operations.map((op) => op.id).join(',');

export function tariffValues(settings: Tariffs) {
  return [
    ...settings.operations.map((op) => op.price),
    ...settings.discounts.map((tier) => tier.percent),
    settings.extra,
    ...settings.factors.map((factor) => factor.value),
  ];
}

export function applyTariffValues(values: unknown): Tariffs {
  if (!Array.isArray(values) || values.length !== tariffValues(tariffs).length) throw new Error();
  const entries = values;
  let i = 0;
  function next(min: number, max: number) {
    const value: unknown = entries[i++];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < min || value > max) {
      throw new Error();
    }
    return value;
  }
  return {
    operations: tariffs.operations.map((op) => ({ ...op, price: next(0, 1000000000) })),
    discounts: tariffs.discounts.map((tier) => ({ ...tier, percent: next(0, 100) })),
    extra: next(0, 100),
    factors: tariffs.factors.map((factor) => ({ ...factor, value: next(0.001, 100) })),
  };
}
