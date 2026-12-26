import { ClipboardCheck, ReceiptText, Truck, ArrowDownRight } from 'lucide-react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { copy } from '@/config/content/S11';
import s from './S11.module.css';
const icons = [ClipboardCheck, ReceiptText, Truck];
export default function S11() {
  return (
    <Section id="s11" aria-labelledby="s11-title">
      <Container>
        <Heading level={2} id="s11-title">
          {copy.title}
        </Heading>
        <div className={s.issues}>
          {copy.issues.map(({ label, answer, href, link }, index) => {
            const Icon = icons[index];
            return (
              <article key={href}>
                <Icon size="var(--icon-lg)" aria-hidden />
                <Heading level={3}>{label}</Heading>
                <p>{answer}</p>
                <a href={href}>
                  {link}
                  <ArrowDownRight size="var(--icon-md)" aria-hidden />
                </a>
              </article>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}
