import { origin, indexable } from '@/config/search';
export const metadata = {
  referrer: 'no-referrer',
  metadataBase: origin,
  title: 'АЛГА — фулфилмент в Казани',
  description:
    'Фулфилмент в Казани для Wildberries и Ozon. Поставки FBO, сборка заказов FBS, хранение и кросс-докинг. Посмотрите склад и рассчитайте стоимость партии.',
  verification: {
    yandex: ['784b767ce7a01734', '6c6233bb08749308', '4f87c604f6c419cc'],
  },
  robots: { index: indexable, follow: indexable },
};
