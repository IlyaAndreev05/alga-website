import Visit from '@/sections/S24';
import { arrival } from '@/config/navigation';
import Arrival from './Arrival';

export const metadata = { title: arrival.pageTitle };

export default function ContactsPage() {
  return (
    <>
      <Arrival />
      <Visit />
    </>
  );
}
