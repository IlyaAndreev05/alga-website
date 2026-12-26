'use client';

import { useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { Button, IconButton, LinkButton } from '@/components/ui/Action';
import LeadForm from '@/components/LeadForm';
import dialogStyles from '@/components/LeadDialog.module.css';
import { copy, issues } from '@/config/content/S11';
import styles from './S11.module.css';

export default function S11() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState([0, 1]);
  const tasks = issues.filter((_, index) => selected.includes(index));
  const all = tasks.length === issues.length;
  const plan = [copy.plan, ...tasks.map(({ stage, task }, i) => `${i + 1}. ${stage}\n${task}`)].join(
    '\n\n',
  );

  return (
    <Section id="s11" aria-labelledby="s11-title">
      <Container className={styles.layout}>
        <div>
          <Heading level={2} id="s11-title">
            {copy.title}
          </Heading>
          <p className={styles.intro}>{copy.intro}</p>
          <div className={styles.options} role="group" aria-label={copy.label}>
            {issues.map(({ label }, index) => (
              <label key={label}>
                <input
                  type="checkbox"
                  checked={selected.includes(index)}
                  onChange={() =>
                    setSelected((current) =>
                      current.includes(index)
                        ? current.filter((id) => id !== index)
                        : [...current, index],
                    )
                  }
                />
                {label}
              </label>
            ))}
          </div>
          <Button
            className={styles.toggle}
            variant="plain"
            onClick={() => setSelected(all ? [] : issues.map((_, i) => i))}
          >
            {all ? copy.clear : copy.all}
          </Button>
        </div>
        <div className={styles.sheet}>
          <Heading level={3}>{copy.plan}</Heading>
          <div aria-live="polite" className={styles.tasks}>
            {tasks.length ? (
              <ol>
                {tasks.map(({ stage, task }) => (
                  <li key={stage}>
                    <strong>{stage}</strong>
                    <p>{task}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <p>{copy.empty}</p>
            )}
          </div>
          {tasks.length > 0 && (
            <div className={styles.actions}>
              <Button aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
                {copy.action}
              </Button>
              <LinkButton
                variant="plain"
                download="alga-plan.txt"
                href={'data:text/plain;charset=utf-8,' + encodeURIComponent('\uFEFF' + plan)}
              >
                <Download size="var(--icon-md)" aria-hidden />
                {copy.save}
              </LinkButton>
            </div>
          )}
        </div>
        <dialog className={dialogStyles.dialog} ref={dialog} aria-labelledby="plan-heading">
          <IconButton
            aria-label={copy.close}
            className={dialogStyles.close}
            onClick={() => dialog.current?.close()}
          >
            <X aria-hidden />
          </IconButton>
          <h2 id="plan-heading">{copy.action}</h2>
          <p className={styles.summary}>{tasks.map(({ label }) => label).join(', ')}</p>
          <LeadForm key={plan} source="first" details={plan} />
        </dialog>
      </Container>
    </Section>
  );
}
