import { Container, Heading, Section } from '@/components/ui/Primitives';
import { ContactButton } from '@/components/ContactButton';
import { words, tasks } from '@/config/content/S05';

import styles from './S05.module.css';

export default function S05() {
  return (
    <Section id="s05" className={styles.dark} aria-labelledby="s05-title">
      <Container className={styles.layout}>
        <div className={styles.story}>
          <Heading level={2} id="s05-title">
            {words.lead} <span>{words.question}</span>
          </Heading>
          <p>{words.body}</p>
        </div>
        <div className={styles.options}>
          <Heading level={3} id="s05-tasks">
            {words.title}
          </Heading>
          <ul aria-labelledby="s05-tasks">
            {tasks.map((task) => (
              <li key={task}>{task}</li>
            ))}
          </ul>
          <ContactButton variant="primary">{words.discuss}</ContactButton>
        </div>
      </Container>
    </Section>
  );
}
