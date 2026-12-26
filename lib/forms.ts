import { z } from 'zod';

const email =
  /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,63}$/i;
export const mailbox = (value: string) =>
  value.length <= 254 && value.split('@')[0].length <= 64 && email.test(value);

const validVersion = (value: string) => /^[A-Za-z0-9._-]{1,48}$/.test(value);
export function leadsEnabled(flag: string | undefined, version: string) {
  return (!flag || flag === '1') && validVersion(version);
}
export const contactType = (value: string) => (value.includes('@') ? 'email' : 'phone');

function validContact(value: string) {
  if (contactType(value) === 'email') return mailbox(value);
  const digits = value.replace(/\D/g, '');
  return (
    value.length <= 32 && /^\+?[0-9 ()-]+$/.test(value) && digits.length >= 10 && digits.length <= 15
  );
}

// Format complete Russian numbers on blur so a numeric email prefix stays editable.
export function maskContact(value: string) {
  const clean = value.trim();
  if (!/^\+?[0-9 ()-]+$/.test(clean)) return clean;
  const digits = clean.replace(/\D/g, '');
  if (!/^[78]\d{10}$/.test(digits) || clean.startsWith('+8')) return clean;
  const prefix = digits.startsWith('8') ? '8' : '+7';
  return digits.replace(/^.(\d{3})(\d{3})(\d{2})(\d{2})$/, prefix + ' ($1) $2-$3-$4');
}

export const leadSchema = z.object({
  contact: z.string().trim().refine(validContact, 'Укажите корректный телефон или email.'),
  consent: z.boolean().refine((value) => value, 'Необходимо согласие на обработку персональных данных.'),
});
export type Lead = z.infer<typeof leadSchema>;

function measurement(label: string) {
  return z
    .string()
    .trim()
    .transform((value) => value.replace(',', '.'))
    .refine(
      (value) => /^\d*\.?\d+$/.test(value) && Number.isFinite(Number(value)) && Number(value) >= 0.01,
      `${label} должна быть не меньше 0,01 см.`,
    );
}

export const packagingSchema = leadSchema.extend({
  link: z
    .string()
    .trim()
    .max(1000, 'Ссылка должна быть короче 1001 символа.')
    .refine((value) => {
      if (!/^https?:\/\/[^/\s]+\S*$/i.test(value) || !URL.canParse(value)) return false;
      const { hostname, username, password } = new URL(value);
      return !username && !password && /^[^.]+(?:\.[^.]+)+$/.test(hostname);
    }, 'Некорректная ссылка. Укажите полный адрес товара, например https://example.ru/product.'),
  length: measurement('Длина'),
  width: measurement('Ширина'),
  height: measurement('Высота'),
  batch: z
    .string()
    .trim()
    .refine(
      (value) => /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) && Number(value) > 0,
      'Укажите тираж целым числом от 1.',
    ),
  fragile: z.boolean(),
  protection: z.string().trim().max(200, 'Описание не должно превышать 200 символов.'),
});
export type Packaging = z.infer<typeof packagingSchema>;
