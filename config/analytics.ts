/** События v1. Вне активной сессии функция ничего не сохраняет. */
export const goals = [
  'section_view',
  'cta_click',
  'service_select',
  'calc_start',
  'calc_step',
  'calc_result',
  'estimate_download',
  'calc_to_form',
  'form_view',
  'form_start',
  'form_submit_attempt',
  'form_validation_error',
  'lead_success',
  'form_submit_error',
  'phone_click',
  'email_click',
  'messenger_click',
  'route_click',
  'faq_open',
  'case_view',
  'warehouse_video_start',
  'warehouse_video_complete',
  'experiment_exposure',
] as const;
type Goal = (typeof goals)[number];
const dictionary: Record<string, readonly string[]> = {
  page_id:
    'home calculator fbo fbs packing storage blog article contacts prices privacy consent cookies documents'.split(
      ' ',
    ),
  section_id: [
    ...Array.from({ length: 32 }, (_, n) => 's' + String(n + 1).padStart(2, '0')),
    'prices',
    'documents',
    'benefits',
    'contact',
    'fbo',
    'fbs',
    'storage',
    'packing',
    'wms',
    'warehouse',
    'stories',
    'loyalty',
    'referral',
    'game',
    'contacts',
    'faq',
    'cases',
    'services',
    'hero',
    'calculator',
    'blog',
  ],
  service: ['fbo', 'fbs', 'storage', 'packing', 'wms', 'delivery', 'crossdock', 'warehouse'],
  scheme: ['fbo', 'fbs', 'warehouse'],
  form_id: ['hero', 'bottom', 'service', 'packing', 'calculator', 'fbo', 'fbs', 'storage'],
  cta_id: ['calculate', 'contact', 'quote', 'start', 'details', 'prices', 'request'],
  placement: ['header', 'footer', 'main', 'dialog', 'hero', 'bottom', 'service', 'calculator'],
  combination_id: ['d01'],
  experiment_id: [],
  variant_id: [],
  step_id: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
  error_code: [
    'required',
    'format',
    'range',
    'consent',
    'network',
    'server',
    'rate_limit',
    'invalid',
    'timeout',
    'unavailable',
  ],
};
type Params = Record<string, string | undefined>;
type Send = (goal: Goal, params: Params) => void;
let send: Send | undefined;
export function bindGoals(handler?: Send) {
  send = handler;
}
export function track(goal: Goal, params: Params = {}) {
  if (!send || !goals.includes(goal)) return;
  const safe = Object.fromEntries(
    Object.entries(params).filter(
      ([key, value]) =>
        Object.hasOwn(dictionary, key) && typeof value === 'string' && dictionary[key].includes(value),
    ),
  );
  if (goal === 'experiment_exposure' && !(safe.experiment_id && safe.variant_id)) return;
  try {
    send(goal, safe);
  } catch {
    /* Сбой счётчика не останавливает расчёт или заявку. */
  }
}

export const utm: Record<string, string[]> = {
  utm_source: ['yandex', 'vk', 'telegram', 'partner', 'qr'],
  utm_medium: ['cpc', 'social', 'referral', 'offline', 'organic'],
  utm_campaign: ['kazan', 'fbo', 'fbs', 'warehouse', 'alga', 'partner01'],
  utm_content: ['hero', 'card', 'poster', 'story', 'article'],
  utm_term: ['fulfillment', 'packing', 'storage', 'delivery'],
};
export function tags(search: string) {
  const values = new URLSearchParams(search);
  const out = new URLSearchParams();
  for (const [k, list] of Object.entries(utm)) {
    const v = values.getAll(k);
    if (v.length === 1 && list.includes(v[0])) out.set(k, v[0]);
  }
  for (const [k, list] of Object.entries({
    scheme: ['FBO', 'FBS', 'fbo', 'fbs'],
    service: ['storage', 'packing'],
  })) {
    const v = values.getAll(k);
    if (v.length === 1 && list.includes(v[0])) out.set(k, v[0]);
  }
  return out.size ? '?' + out : '';
}
export function pageId(path: string) {
  const key = path.replace(/^\/|\/$/g, '') || 'home';
  return dictionary.page_id.includes(key)
    ? key
    : /^blog\/(alga|packing|ozon|wb|wms|vybrat-fulfilment|spor-so-skladom|sravnenie-fulfilmentov)$/.test(key)
      ? 'article'
      : '';
}

export const consent = {
  host: process.env.NEXT_PUBLIC_ANALYTICS_HOST || '',
  webvisor: process.env.NEXT_PUBLIC_WEBVISOR_VERIFIED === '1',
  key: 'alga:metrics-v2',
  days: 180,
  settings: 'Настройки аналитики',
  title: 'Аналитика сайта',
  explain:
    'С вашего разрешения подключим Яндекс Метрику, чтобы понять, как пользуются сайтом. Вебвизор записывает действия с маскировкой ввода. Выбор можно изменить внизу страницы.',
  preview: 'Метрика отключена. Запись действий со скрытым вводом требует согласия.',
  cookies: 'Подробнее',
  allow: 'Принять',
  refuse: 'Отказаться',
  withdraw: 'Отозвать согласие',
  close: 'Закрыть',
  blocked: 'Не удалось сохранить выбор. Аналитика отключена.',
};
