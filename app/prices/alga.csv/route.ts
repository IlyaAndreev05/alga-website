import { tariffs } from '@/config/tariffs';
import { prices } from '@/config/prices';

export const dynamic = 'force-static';
export function GET() {
  const rows = [
    [prices.group, prices.name, 'Условие', prices.unit, prices.rate],
    ...tariffs.operations.map((r) => [
      r.group,
      r.name,
      r.description,
      r.unit,
      r.price?.toString().replace('.', ',') ?? prices.ask,
    ]),
  ];
  const csv = rows
    .map((row) =>
      row.map((cell) => '"' + cell.replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"').join(';'),
    )
    .join('\r\n');
  return new Response('\uFEFF' + csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
