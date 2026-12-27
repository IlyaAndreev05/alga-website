'use client';
import { Container, Heading, Section, Text } from '@/components/ui/Primitives';
import { IconButton, LinkButton } from '@/components/ui/Action';
import { copy, examples } from '@/config/content/S09';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, Pause, Play, X } from 'lucide-react';
import { connectConveyor, Carton, Rollers } from './CaseConveyor';
import s from './S09.module.css';

export default function S09() {
  const stage = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const belt = useRef<ReturnType<typeof connectConveyor> | null>(null);
  const [selected, select] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const current = examples[(selected ?? 0) % examples.length];

  useEffect(() => {
    const controller = connectConveyor(stage.current!, dialog.current!, setPaused);
    belt.current = controller;
    return () => {
      controller.destroy();
      belt.current = null;
    };
  }, []);

  useEffect(() => {
    if (selected === null) return;
    dialog.current!.showModal();
    dialog.current!.scrollTop = 0;
    belt.current?.schedule();
  }, [selected]);

  return (
    <Section id="s09">
      <Container>
        <div className={s.head}>
          <Heading level={2}>{copy.title}</Heading>
          <div>
            <Text tone="lead">{copy.intro}</Text>
            <div className={s.reviews}>
              <span>{copy.reviews}</span>
              {copy.sources.map(([label, url]) => (
                <a key={url} href={url} target="_blank" rel="noopener noreferrer">
                  {label} <ArrowUpRight size="var(--icon-sm)" aria-hidden="true" />
                </a>
              ))}
              <IconButton
                aria-label={paused ? copy.play : copy.pause}
                title={paused ? copy.play : copy.pause}
                onClick={() => belt.current?.togglePause()}
              >
                {paused ? <Play size="var(--icon-md)" /> : <Pause size="var(--icon-md)" />}
              </IconButton>
            </div>
          </div>
        </div>
      </Container>
      <div ref={stage} className={s.stage}>
        <Rollers />
        {examples.map(({ name, icon, mark }, i) => (
          <IconButton
            key={i}
            className={s.box}
            data-parcel={i}
            aria-label={`${selected === i ? copy.close : copy.open} · ${name}`}
            aria-controls="shipment-story"
            aria-expanded={selected === i}
            data-goal="case_view"
            aria-haspopup="dialog"
            onClick={() => select(i)}
          >
            <Carton name={mark} icon={icon} />
          </IconButton>
        ))}
        <dialog
          ref={dialog}
          id="shipment-story"
          aria-labelledby="shipment-title"
          className={s.story}
          onClose={() => select(null)}
          onClick={(event) => {
            if (event.target !== event.currentTarget) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const { clientX: x, clientY: y } = event;
            if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
              event.currentTarget.close();
            }
          }}
        >
          <header>
            <span className={s.code} aria-hidden="true" />
            <IconButton aria-label={copy.close} onClick={() => dialog.current?.close()}>
              <X size="var(--icon-md)" />
            </IconButton>
          </header>
          <Heading level={3} id="shipment-title">
            {current.name}
            {current.market && ' · ' + current.market}
          </Heading>
          <dl>
            {current.story.map((step, index) => (
              <div key={step}>
                <dt>{(current.scenario ? copy.scenarioLabels : copy.labels)[index]}</dt>
                <dd>{step}</dd>
              </div>
            ))}
          </dl>
          <LinkButton
            variant="primary"

            href="/calculator"
          >
            {copy.action}
            <ArrowRight size="var(--icon-md)" />
          </LinkButton>
        </dialog>
      </div>
    </Section>
  );
}
