import s from './S32.module.css';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { copy } from '@/config/content/S32';
import LeadForm from '@/components/LeadForm';
import Image from 'next/image';
import { publicPath } from '@/lib/paths';
import { site } from '@/config/site';

export default function S32() {
  return (
    <Section id="s32" className={s.panel}>
      <Container className={s.grid}>
        <div>
          <Heading level={2}>{copy.title}</Heading>
          <p>{copy.intro}</p>
          <LeadForm source="final" />
        </div>
        <Image
          width={1080}
          height={1440}
          sizes="(max-width: 47.5rem) 92vw, 46vw"
          src={publicPath(site.closingPhoto)}
          loading="eager"
          fetchPriority="low"
          alt="Алмаз и Ильнар с посылкой на складе АЛГА"
        />
      </Container>
    </Section>
  );
}
