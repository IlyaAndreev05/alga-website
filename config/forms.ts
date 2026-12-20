export const consentVersion = process.env.NEXT_PUBLIC_CONSENT_VERSION || '';
export const consentText = process.env.NEXT_PUBLIC_CONSENT_TEXT || '';
export const leadsApi = process.env.NEXT_PUBLIC_LEADS_API || '';
export const leadsEnabled =
  /^https:\/\/[a-z0-9.-]+(:\d+)?\/leads$/.test(leadsApi) &&
  !!consentVersion.trim() &&
  !!consentText.trim();
export const formCopy = {
  heading: 'Как с вами связаться?',
  name: 'Имя или компания',
  phone: 'Телефон',
  service: 'Услуга',
  quantity: 'Количество товара, шт.',
  volume: 'Входящий объём, м³',
  message: 'Комментарий',
  task: 'Краткое ТЗ',
  choose: 'Выберите услугу',
  examplePhone: '+7 (___) ___-__-__',
  exampleTask:
    'Проверить товар на брак, промаркировать, разложить по коробам и отгрузить на склад Wildberries.',
  consent: 'Даю согласие на обработку персональных данных',
  policy: 'Политика обработки данных',
  note: '— обязательные поля',
  errors: 'Исправьте ошибки',
  pending: 'Отправляем…',
  success: 'Заявка принята',
  retry: 'Повторить отправку',
  consentUrl: '/consent/',
  policyUrl: '/privacy/',
};
