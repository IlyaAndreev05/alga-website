import { Container, Heading, Section } from '@/components/ui/Primitives';
import { ContactButton } from '@/components/ContactButton';
import { offer, tag } from '@/config/content/S04';

import { Scissors } from 'lucide-react';
import TicketScene from './TicketScene';
import styles from './S04.module.css';

export default function S04() {
  return (
    <Section id="s04" aria-labelledby="trial-heading">
      <TicketScene>
        <Container>
          <div className={styles.ticket}>
            <div className={styles.main}>
              <Heading level={2} id="trial-heading">
                {offer.title}
              </Heading>
              {offer.reason && (
                <p className={styles.reason}>
                  <strong>{offer.why}</strong> {offer.reason}
                </p>
              )}
            </div>
            <div className={styles.stub}>
              <Scissors className={styles.cut} size="var(--icon-lg)" aria-hidden />
              <div className={styles.label} aria-hidden>
                <span className={styles.bars} />
                <span className="kicker">{tag}</span>
              </div>
              <ContactButton>{offer.button}</ContactButton>
            </div>
          </div>
        </Container>
      </TicketScene>
    </Section>
  );
}
