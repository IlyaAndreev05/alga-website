import { Loyalty } from '@/components/Loyalty';
import { Heading, Container, Section, Grid, Stack, Card } from '@/components/ui/Primitives';
import { words } from '@/config/content/S20';
import LeadForm from '@/components/LeadForm';
import { site } from '@/config/site';
import { pageMetadata } from '@/config/search';

export const metadata = pageMetadata(
  '/partners/',
  'Для партнёров — АЛГА',
  'Программа лояльности АЛГА, вознаграждение за привлечённых клиентов и контакты для обсуждения сотрудничества.',
);

export default function PartnersPage() {
  return (
    <Section>
      <Container>
        <Grid>
          <Stack>
            <Heading level={1}>Для партнёров</Heading>
            <Loyalty level={2} />
            <Heading level={2}>{words.friend}</Heading>
            <p>{words.reward}</p>
            <Heading level={2}>Партнёрская программа</Heading>
            <p>
              За привлечённых клиентов — вознаграждение на выбор: 10% от чека в течение 3 месяцев или 3%
              от чека в течение 6 месяцев. Порядок выплат согласовывается индивидуально.
            </p>
            <p>
              Обсудить сотрудничество: <a href={site.phoneHref}>{site.phone}</a>,{' '}
              <a href={`mailto:${site.email}`}>{site.email}</a> или <a href={site.max}>MAX</a>. На связи{' '}
              {site.hours} по Москве.
            </p>
          </Stack>
          <Card>
            <LeadForm source="partners" />
          </Card>
        </Grid>
      </Container>
    </Section>
  );
}
