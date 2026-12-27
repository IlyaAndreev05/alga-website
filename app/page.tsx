import Landing from '@/components/Landing';
import { site } from '@/config/site';
import { topics } from '@/config/content/S30';
import { absolute } from '@/config/search';
import { metadata as root } from '@/config/content/layout';
export const metadata = {
  alternates: { canonical: absolute('/') },
  openGraph: {
    title: root.title,
    description: root.description,
    url: absolute('/'),
    locale: 'ru_RU',
    images: [absolute('/images/warehouse.webp')],
  },
};
const [opens, closes] = site.hours.split('–');
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'LocalBusiness',
      name: site.brand,
      telephone: site.phone,
      email: site.email,
      url: absolute('/'),
      image: absolute('/images/warehouse.webp'),
      hasMap: site.maps,
      sameAs: [site.twoGis, site.avito, site.max],
      address: {
        '@type': 'PostalAddress',
        postalCode: site.postalCode,
        addressCountry: 'RU',
        addressLocality: site.city,
        streetAddress: site.street,
      },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        opens,
        closes,
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: topics.map(([name, text]) => ({
        '@type': 'Question',
        name,
        acceptedAnswer: { '@type': 'Answer', text },
      })),
    },
  ],
};
export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }}
      />
      <Landing />
    </>
  );
}
