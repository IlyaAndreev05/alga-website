import { rates, storageRate, tiers } from '@/lib/quote';

export const dynamic = 'force-static';

// Export only the tariff data published on the site. Quotes and internal workbook
// sheets must never be embedded in the downloadable price list.
export function GET() {
  const rows = [
    ['Раздел', 'Услуга', 'Единица', 'Базовая ставка, ₽', 'Коэффициент', 'Цена, ₽'],
    ...rates.filter(({id}) => id < 39 || id > 41).map(({ group, name, unit, price, factor }) => [
      group, name, unit, price, factor ?? 1, Math.round(price * (factor ?? 1) * 100) / 100,
    ]),
    ...tiers.map(({ id, max, price }) => [
      'FBS под ключ', id + ' · до ' + max.toLocaleString('ru-RU') + ' л', 'шт.', price, 1, price,
    ]),
    ['FBS под ключ', 'Хранение', 'литр в сутки', storageRate, 1, storageRate],
  ];
  const csv = rows.map(row => row.map(value => typeof value === 'number'
    ? String(value).replace('.', ',')
    : '"' + value.replaceAll('"', '""') + '"'
  ).join(';')).join('\r\n');
  return new Response('\ufeff' + csv + '\r\n', {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="ALGA.csv"',
    },
  });
}
