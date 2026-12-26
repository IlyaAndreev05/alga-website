import { Container, Heading, Section, Stack } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { site } from '@/config/site';

export default function S07() {
  return (
    <Section id="s07">
      <Container>
        <Stack>
          <Heading level={2}>{site.warehouse}</Heading>
          <div>
            <LinkButton variant="primary" href="/warehouse-costs">
              {site.compare}
            </LinkButton>
          </div>
        </Stack>
      </Container>
    </Section>
  );
}
