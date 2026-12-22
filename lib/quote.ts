import { catalog } from './catalog.ts';

export const tiers = [
  { id: 'XS', max: 0.5, price: 20 },
  { id: 'S', max: 1, price: 30 },
  { id: 'M', max: 5, price: 40 },
  { id: 'L', max: 15, price: 50 },
  { id: 'XL', max: 30, price: 100 },
  { id: 'XXL', max: 100, price: 250 },
];
export const discountSteps = [0, 5, 10, 15, 20];
export const storageRate = 0.06;
export const sizes = [
  { label: 'Мелкий', value: 0.7 },
  { label: 'Средний', value: 1 },
  { label: 'Крупный', value: 2 },
];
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
const decimal = (raw: string) => /^\d{1,6}([.,]\d{1,4})?$/.test(raw) && valueOf(raw) > 0;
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
  discount: number;
  bySize: boolean;
  size: number;
};
type Line = { label: string; detail: string; amount: number };
const copies = {
  qty: 'Укажите количество от 1 до 999 999 штук.',
  volume: 'Укажите объём товара в упаковке в литрах.',
  large: 'Для объёма свыше 100 л запросите индивидуальный тариф.',
  discount: 'Проверьте размер скидки.',
  days: 'Срок хранения — целое число суток от 0 до 9 999.',
  size: 'Для таких габаритов запросите индивидуальную ставку.',
  shipping: 'Количество палет на этом маршруте превышает лимит рейса. Запросите расчёт.',
  empty: 'Выберите хотя бы одну услугу.',
  count: 'Проверьте количество и габарит',
  storage: 'Хранение',
  work: 'Сборка и отгрузка',
  discountLabel: 'Скидка на работы',
};
export function quote(input: Input) {
  const { qty, mode, volume, days, selection, discount, bySize, size } = input;
  const lines: Line[] = [];
  const fail = (error: string) => ({ lines: [] as Line[], total: 0, perItem: 0, error });
  if (!integer(qty)) return fail(copies.qty);
  const q = Number(qty);
  function add(label: string, detail: string, amount: number) {
    lines.push({ label, detail, amount: round(amount) });
  }
  if (mode === 'FBS' && !bySize) {
    if (!decimal(volume)) return fail(copies.volume);
    const liters = valueOf(volume);
    const tier = tiers.find((t) => liters <= t.max);
    if (!tier) return fail(copies.large);
    if (!discountSteps.includes(discount)) return fail(copies.discount);
    if (!/^\d{1,4}$/.test(days)) return fail(copies.days);
    add(copies.work + ' · ' + tier.id, q + ' × ' + money(tier.price), q * tier.price);
    if (discount) add(copies.discountLabel, discount + '%', (-q * tier.price * discount) / 100);
    if (Number(days) > 0)
      add(
        copies.storage,
        q + ' × ' + volume + ' л × ' + days + ' сут. × ' + money(storageRate),
        q * liters * Number(days) * storageRate,
      );
  } else {
    const ids = mode === 'FBS' ? [size] : Object.keys(selection).map(Number);
    if (!ids.length) return fail(copies.empty);
    for (const id of ids) {
      const row = lookup(id);
      if (!row || (id >= 39 && id <= 41) !== (mode === 'FBS')) return fail(copies.size);
      const edit = mode === 'FBS' ? {} : selection[id];
      const raw = edit.count ?? (row.unit === 'шт.' ? qty : '1');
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

// Treat quantities, packaged volume and storage time as different units.
// A bare number is usable only when it is the sole remaining candidate.
function taskQuantity(text: string) {
  const cleaned = text
    .replace(/(\d)[   ](?=\d{3}(?!\d))/g, '$1')
    .replace(/\d+(?:[.,]\d+)?(?:\s*[xх×*]\s*\d+(?:[.,]\d+)?){1,2}\s*(?:см|мм|м)?/gi, ' ')
    .replace(
      /\d+(?:[.,]\d+)?\s*(?:мл|миллилитр\p{L}*|л(?:итр\p{L}*)?|сут\p{L}*|дн\p{L}*|день|час\p{L}*|месяц\p{L}*|недел\p{L}*|кг|г|см|мм|м[³3]?|короб\p{L}*|паллет\p{L}*|палет\p{L}*|%|₽)(?!\p{L})/giu,
      ' ',
    );
  const explicit = [
    ...cleaned.matchAll(
      /(?:^|[\s:(])(\d+)\s*(?:шт(?:ук\p{L}*)?|ед(?:иниц\p{L}*)?|товар\p{L}*|издели\p{L}*|заказ\p{L}*)(?!\p{L})/giu,
    ),
  ];
  if (explicit.length) return explicit.length === 1 ? explicit[0][1] : '';
  const candidates = [...cleaned.matchAll(/(?:^|[\s:(])(\d+)(?=$|\s|[.,;:)](?!\d))/g)];
  return candidates.length === 1 ? candidates[0][1] : '';
}

// Keep positive requests after a negative clause, e.g. «без маркировки
// нужно упаковать», but exclude the full list in «без проверки и маркировки».
function requestedWork(text: string) {
  return text
    .replace(/\p{L}+\s+не\s+(?:нуж\p{L}*|требу\p{L}*|надо|будет)/giu, ' ')
    .replace(
      /(?:^|[\s,;])(?:без|не|кроме)\s+[^,;.!?\n]*?(?=[,;.!?\n]|\s+(?:но|зато|нужн\p{L}*|упаковать|наклеить|проверить|промаркировать)(?!\p{L})|$)/giu,
      ' ',
    )
    .replace(/\p{L}+\s+нет(?!\p{L})/giu, ' ');
}

// The FBS band uses packaged volume. Only infer it when all three sides
// and their common unit are explicit, with no second set of dimensions.
function volumeFromDimensions(text: string) {
  const matches = [...text.matchAll(
    /(?:^|[\s:(])(\d+(?:[.,]\d+)?)\s*[xх×*]\s*(\d+(?:[.,]\d+)?)\s*[xх×*]\s*(\d+(?:[.,]\d+)?)\s*(см|мм)(?!\p{L})/giu,
  )];
  if (matches.length !== 1) return '';
  const [, a, b, c, unit] = matches[0];
  const liters = valueOf(a) * valueOf(b) * valueOf(c) / (unit.toLowerCase() === 'мм' ? 1000000 : 1000);
  return liters > 0 ? String(Math.ceil(Number((liters * 10000).toPrecision(12))) / 10000) : '';
}

export function parseTask(text: string) {
  const mode = /fbs|фбс/i.test(text) ? ('FBS' as const) : ('FBO' as const);
  const qty = taskQuantity(text);
  const measures = [
    ...text.matchAll(/(?:^|[\s:(])(\d+(?:[.,]\d+)?)\s*(мл|миллилитр\p{L}*|л(?:итр\p{L}*)?)(?!\p{L})/giu),
  ];
  const measure = measures.length === 1 ? measures[0] : null;
  const volume = measure
    ? /^м/i.test(measure[2]) ? String(valueOf(measure[1]) / 1000) : measure[1]
    : measures.length === 0 ? volumeFromDimensions(text) : '';
  const work = requestedWork(text);
  const days = work.match(/(?:^|[\s:(])(\d+)\s*(?:сут|дн|ден)/i)?.[1] ?? '';
  const selection: Selection = {};
  if (/при[её]м|принять|размещ/i.test(work)) selection[15] = {};
  if (/маркир|этикет|стикер|штрих/i.test(work)) selection[16] = {};
  if (/провер|осмотр|брак|контроль качества|(?:^|\s)отк(?![а-я])/i.test(work)) selection[18] = {};
  if (/сортир/i.test(work)) selection[29] = {};
  if (/сборк[ауи]|собрать|формировани[ея]/i.test(work) && /короб/i.test(work)) {
    selection[61] = { count: work.match(/(\d+)\s*короб/i)?.[1] ?? '' };
  }
  if (/в короб|и коробк/i.test(work)) selection[27] = {};
  if (/упак|пакет|пл[её]нк|zip|зип/i.test(work) && !/упак\p{L}*\s+в короб/iu.test(work)) {
    const kind = /пузыр/i.test(work) ? 51 : /zip|зип/i.test(work) ? 47 : /поф/i.test(work) ? 55 : 43;
    selection[kind + (/мелк/i.test(work) ? 0 : /крупн/i.test(work) ? 2 : 1)] = {};
  }
  return { qty, volume, days, mode, selection };
}
