import { arrival } from '@/config/navigation';
import { pageMetadata } from '@/config/search';
import Arrival from './Arrival';

export const metadata = pageMetadata(
  '/contacts/',
  arrival.pageTitle,
  'Адрес склада АЛГА в Казани, схема проезда, часы работы и контакты для связи с командой фулфилмента.',
);

export default function ContactsPage() {
  return <Arrival />;
}
