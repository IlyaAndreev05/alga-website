import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { copy, tasks } from '@/config/content/S03';
import { contactPath } from '@/config/navigation';
import { ArrowRight, Check } from 'lucide-react';
import styles from './S03.module.css';

export default function S03() {
  return (
    <Section id="s03" className={styles.section} aria-labelledby="s03-title">
      <Container className={styles.layout}>
        <div className={styles.intro}>
          <Heading level={2} id="s03-title">
            {copy.title}
          </Heading>
          <Text tone="lead">{copy.intro}</Text>
        </div>
        <div className={styles.board}>
          <div className={styles.seller}>
            <Heading level={3}>{copy.seller}</Heading>
            <div className={styles.focus}>
              {copy.keep.map((item) => (
                <strong key={item}>{item}</strong>
              ))}
            </div>
            <ul aria-hidden="true">
              {tasks.map((task) => (
                <li key={task}>
                  <s>{task}</s>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.team}>
            <Heading level={3}>{copy.team}</Heading>
            <strong>{copy.handoff}</strong>
            <ul>
              {tasks.map((task) => (
                <li key={task}>
                  <Check size="var(--icon-sm)" aria-hidden />
                  {task}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className={styles.cta}>
          <LinkButton href={contactPath}>
            {copy.action}
            <ArrowRight size="var(--icon-md)" aria-hidden />
          </LinkButton>
        </div>
      </Container>
    </Section>
  );
}
