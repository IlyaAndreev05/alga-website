import type { Row } from 'write-excel-file/browser';
import { calculator as copy } from '@/config/calculator';
import { site } from '@/config/site';
import { estimateText, type CalculationInput, type CalculationResult } from './calculation';

async function workbook(input: CalculationInput, result: CalculationResult) {
  const { default: writeExcel } = await import('write-excel-file/browser');
  const label = (value: string) => ({ value, fontWeight: 'bold' as const });
  const amount = (value: number | null) =>
    value === null ? copy.unknown : { value, format: '#,##0.00 "₽"' };
  const rows: Row[] = [
    [label(site.brand + ' · ' + copy.text.heading)],
    [copy.scheme, input.scheme],
    ...result.metrics.map(({ label, value }) => [label, value]),
    [],
    [
      'Услуга',
      'Количество',
      'Единица',
      copy.text.rate,
      copy.text.amount,
      'Коэффициент',
      'Скидка, %',
      'Экономия',
      'Детали расчёта',
    ].map(label),
    ...result.lines.map((line) => [
      { value: line.name, wrap: true },
      line.quantity,
      line.unit,
      amount(line.rate),
      amount(line.amount),
      line.factor,
      line.discount,
      amount(line.saving),
      line.detail,
    ]),
    [],
  ];
  if (result.total === null && result.knownSubtotal !== null)
    rows.push([copy.knownSubtotal, null, null, null, amount(result.knownSubtotal)]);
  if (result.perItem !== null) rows.push([copy.perItem, null, null, null, amount(result.perItem)]);
  rows.push(
    [
      label(input.scheme === 'FBS' ? copy.weekTotal : copy.total),
      null,
      null,
      null,
      result.total === null ? copy.individual : amount(result.total),
    ],
    [],
    ...[...result.notes, copy.estimate].map((value) => [{ value, wrap: true }]),
    [site.phone, site.email],
  );
  return writeExcel(
    rows,
    { sheet: 'Смета', columns: [62, 32, 18, 24, 30, 18, 16, 22, 55].map((width) => ({ width })) },
    { worker: false },
  ).toBlob();
}

// Canvas units are export pixels, independent of CSS and the visitor's screen.
async function imagePages(input: CalculationInput, result: CalculationResult, paginated: boolean) {
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  const styles = getComputedStyle(document.documentElement);
  const color = (key: string) => styles.getPropertyValue('--' + key).trim();
  const width = 1000,
    margin = 56,
    rowHeight = 32,
    top = 130;
  const font = '22px ' + color('font');
  ctx.font = font;
  const rows: string[] = [];
  const body = estimateText(input, result).split(/\r?\n/).slice(1);
  for (const line of body) {
    let text = '';
    for (const word of line.split(' ')) {
      const next = text ? text + ' ' + word : word;
      if (text && ctx.measureText(next).width > width - 2 * margin) {
        rows.push(text);
        text = word;
      } else text = next;
    }
    rows.push(text);
  }
  const height = paginated ? Math.round(width * Math.SQRT2) : top + rows.length * rowHeight + 100;
  const perPage = Math.floor((height - top - 100) / rowHeight);
  const pages = Math.ceil(rows.length / perPage);
  canvas.width = width;
  canvas.height = height;
  const images: string[] = [];
  for (let page = 0; page < pages; page++) {
    ctx.fillStyle = color('paper');
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = color('orange');
    ctx.fillRect(0, 0, width, 86);
    ctx.fillStyle = color('ink');
    ctx.font = '700 30px ' + color('font');
    ctx.fillText(site.brand + '   /   ' + copy.text.heading, margin, 56);
    const lines = rows.slice(page * perPage, (page + 1) * perPage);
    lines.forEach((text, i) => {
      const strong =
        text === copy.text.parameters ||
        text === copy.text.services ||
        text.startsWith(copy.total) ||
        text.startsWith(copy.weekTotal);
      ctx.font = (strong ? '700 ' : '') + font;
      ctx.fillText(text, margin, top + i * rowHeight, width - 2 * margin);
    });
    ctx.fillStyle = color('muted');
    ctx.font = font;
    ctx.fillText(site.phone + '   ·   ' + site.email, margin, height - 38);
    if (paginated) ctx.fillText(`${page + 1} / ${pages}`, width - 140, height - 38);
    if (paginated) images.push(canvas.toDataURL('image/jpeg', 0.94));
  }
  if (!paginated)
    return new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error('PNG unavailable'))),
        'image/png',
      ),
    );
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  images.forEach((image, index) => {
    if (index) pdf.addPage();
    pdf.addImage(image, 'JPEG', 0, 0, 210, 297);
  });
  return pdf.output('blob');
}

export async function exportEstimate(
  format: 'png' | 'pdf' | 'xlsx',
  input: CalculationInput,
  result: CalculationResult,
) {
  const blob =
    format === 'xlsx'
      ? await workbook(input, result)
      : await imagePages(input, result, format === 'pdf');
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = 'alga-' + input.scheme.toLowerCase() + '.' + format;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 60000);
}
