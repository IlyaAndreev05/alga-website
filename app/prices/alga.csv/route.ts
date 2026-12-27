import { sizes, discounts, storage } from '@/config/fbs';
import { factors, operations } from '@/config/tariffs';
import { prices } from '@/config/prices';

export const dynamic = 'force-static';
export function GET() {
  const decimal = new Intl.NumberFormat('ru-RU', { useGrouping: false }).format;
  const coefficients = Object.entries(factors)
    .map(([name, value]) => `${name} × ${decimal(value)}`)
    .join(', ');
  const rows = [
    [prices.group, prices.name, 'Условие', prices.unit, prices.rate],
    ...operations.map((r) => [
      r.group,
      r.name,
      r.adjustable ? coefficients : '',
      r.unit,
      decimal(r.price),
    ]),
    ...sizes.map(({ name, max, price }) => [
      'FBS',
      `Сборка и отгрузка ${name}`,
      `До ${decimal(max)} л включительно`,
      'шт.',
      decimal(price),
    ]),
    ['FBS', 'Ответственное хранение', '', 'л в сутки', decimal(storage)],
    ...discounts.map(({ min, percent }) => [
      'FBS',
      'Скидка на сборку',
      `От ${min} шт. в неделю — ${percent}%`,
      '',
      '',
    ]),
  ];
  const csv = rows
    .map((row) =>
      row.map((cell) => '"' + cell.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"').join(';'),
    )
    .join('\r\n');
  return new Response('\uFEFF' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
