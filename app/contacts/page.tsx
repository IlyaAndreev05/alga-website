import { site } from '@/config/site';
import { arrival } from '@/config/content';
import Arrival from './Arrival';

export const metadata = {
  title: [arrival.label, arrival.title, site.brand].join(' · '),
  description: [site.address, site.hours, site.phone].join('. '),
  alternates: { canonical: '/contacts/' },
};

export default function ContactsPage() {
  const schema = {
    '@context':'https://schema.org', '@type':'LocalBusiness',
    name:site.brand+' '+site.descriptor, address:site.address, telephone:site.phone,
    email:site.email, hasMap:site.yandex,
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}} />
    <Arrival />
  </>;
}
