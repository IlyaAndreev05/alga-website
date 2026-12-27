import { Container, Heading, Section } from '@/components/ui/Primitives';
import { site } from '@/config/site';
import { arrival } from '@/config/navigation';
import styles from './arrival.module.css';

const contacts = [
  ['Телефон', site.headerPhone, site.headerPhoneHref],
  ['Второй телефон', site.phone, site.phoneHref],
  ['Почта', site.email, `mailto:${site.email}`],
  ['Telegram', 'Написать в Telegram', site.telegram],
  ['WhatsApp', 'Написать в WhatsApp', site.whatsapp],
  ['MAX', 'Написать в MAX', site.max],
  ['Авито', 'Открыть объявление', site.avito],
] as const;

export default function Arrival() {
  return (
    <Section>
      <Container className={styles.content}>
        <Heading level={1}>{arrival.label}</Heading>
        <iframe
          className={styles.map}
          title={`Склад ${site.brand} — ${site.address}`}
          src="https://yandex.ru/map-widget/v1/?mode=search&oid=167659098015&ol=biz&z=17"
          allowFullScreen
        />
        <dl className={styles.list}>
          <div>
            <dt>Склад АЛГА</dt>
            <dd>
              {site.address}
              <nav aria-label={arrival.maps}>
                <a href={site.maps}>{arrival.yandex}</a>
                <a href={site.twoGis}>{arrival.twoGis}</a>
              </nav>
            </dd>
          </div>
          {contacts.map(([label, text, href]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{href ? <a href={href}>{text}</a> : text}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
