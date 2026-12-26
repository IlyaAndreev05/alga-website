import { Container, Heading, Section } from '@/components/ui/Primitives';
import { ContactButton } from '@/components/ContactButton';
import { copy } from '@/config/content/S12';

import { ArrowRight, PackageCheck, ReceiptText } from 'lucide-react';
import styles from './S12.module.css';

export default function S12() {
  return (
    <Section className={styles.section} id="s12">
      <Container className={styles.layout}>
        <div className={styles.intro}>
          <Heading level={2}>{copy.title}</Heading>
          <p>{copy.body}</p>
        </div>
        <div className={styles.ticket} aria-hidden="true">
          <div className={styles.top}>
            {copy.label}
            <span className={styles.barcode} />
          </div>
          <div className={styles.route}>
            <span>
              <ReceiptText size="var(--icon-lg)" />
              {copy.from}
            </span>
            <ArrowRight size="var(--icon-lg)" />
            <span>
              <PackageCheck size="var(--icon-lg)" />
              {copy.to}
            </span>
          </div>
          <p>{copy.note}</p>
        </div>
        <ContactButton>{copy.action}</ContactButton>
      </Container>
    </Section>
  );
}
