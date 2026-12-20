/** Shared between the static frontend and the standalone Node 24 API. */
export const forms = {
  hero: ['Первый экран', 'Начать поставки'],
  bottom: ['Связь с командой', 'Обсудить поставку'],
  service: ['Услуги', 'Обсудить условия'],
  packing: ['Упаковка', 'Рассчитать упаковку'],
  calculator: ['Калькулятор', 'Получить точный расчёт'],
  fbo: ['Получить расчёт FBO', 'Получить точный расчёт'],
} as const;
export type FormID = keyof typeof forms;
export const services = [
  'FBO',
  'FBS',
  'Хранение',
  'Кросс-докинг',
  'Упаковка',
  'Маркировка',
  'Доставка',
  'Консультация',
];
export type Lead = {
  name: string;
  phone: string;
  service: string;
  consent: boolean;
  quantity: string;
  volume: string;
  message: string;
  estimate: string;
};
export const initial: Lead = {
  name: '',
  phone: '',
  service: '',
  consent: false,
  quantity: '',
  volume: '',
  message: '',
  estimate: '',
};
export const messages = {
  name: 'Укажите имя или компанию.',
  phone: 'Введите корректный номер телефона с кодом страны.',
  service: 'Выберите услугу.',
  consent: 'Подтвердите согласие на обработку персональных данных.',
  quantity: 'Укажите количество товара целым числом от 1 до 100 000 000.',
  volume: 'Укажите входящий объём от 0,001 до 100 000 м³.',
  message: 'Укажите необходимые операции и сроки. Максимум 1 500 символов.',
  estimate: 'Проверьте смету в калькуляторе.',
  network: 'Не удалось подтвердить приём. Проверьте соединение и повторите отправку.',
  server: 'Не удалось принять заявку. Повторите отправку позднее.',
  rate_limit: 'Слишком много попыток. Попробуйте через несколько минут.',
  invalid:
    'Проверьте данные и актуальность условий обработки. Если ошибка повторится, свяжитесь с нами по телефону.',
};
export const isFbo = (v: Lead) => v.service === 'FBO';
export function invalidFields(v: Lead) {
  const fields: (keyof Lead)[] = [];
  if (!v.name.trim() || v.name.length > 100 || /[\r\n]/.test(v.name)) fields.push('name');
  if (!/^[+]?[- ()\d]{10,30}$/.test(v.phone.trim()) || !/^\d{10,15}$/.test(v.phone.replace(/\D/g, '')))
    fields.push('phone');
  if (!services.includes(v.service)) fields.push('service');
  if (isFbo(v) && !v.estimate) {
    if (!/^[1-9]\d{0,8}$/.test(v.quantity) || +v.quantity > 1e8) fields.push('quantity');
    if (
      !/^\d+(?:[.,]\d{1,3})?$/.test(v.volume) ||
      !(+v.volume.replace(',', '.') >= 0.001 && +v.volume.replace(',', '.') <= 1e5)
    )
      fields.push('volume');
  }
  if ((isFbo(v) && !v.estimate && !v.message.trim()) || v.message.length > 1500) fields.push('message');
  if (v.estimate.length > 12000) fields.push('estimate');
  if (v.consent !== true) fields.push('consent');
  return fields;
}
