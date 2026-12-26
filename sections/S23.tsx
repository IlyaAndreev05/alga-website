'use client';
import type { PointerEvent } from 'react';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import { LinkButton } from '@/components/ui/Action';
import { copy } from '@/config/content/S23';
import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { publicPath } from '@/lib/paths';
import { site } from '@/lib/siteInfo';
import s from './S23.module.css';

function followCursor(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse') return;
  const scene = event.currentTarget;
  const { left, top, width, height } = scene.getBoundingClientRect();
  const x = (event.clientX - left) / width - 0.5;
  const y = (event.clientY - top) / height - 0.5;
  scene.style.setProperty('--shift', `${-x * 9}%`);
  scene.style.setProperty('--yaw', `${x * 15}deg`);
  scene.style.setProperty('--pitch', `${-y * 7}deg`);
}

function resetView(event: PointerEvent<HTMLDivElement>) {
  event.currentTarget.style.removeProperty('--shift');
  event.currentTarget.style.removeProperty('--yaw');
  event.currentTarget.style.removeProperty('--pitch');
}

export default function S23() {
  const screenshot = publicPath(copy.image);
  return (
    <Section id="s23" className={s.stock} aria-labelledby="stock-heading">
      <Container className={s.layout}>
        <div className={s.intro}>
          <Heading level={2} id="stock-heading">
            {copy.title}
          </Heading>
          <div className={s.info}>
            <p>
              {copy.intro} <a href={copy.homepage}>{copy.product}</a> {copy.description}
            </p>
            <div className={s.links}>
              <LinkButton href={site.account}>
                {copy.login}
                <ArrowUpRight size="var(--icon-md)" aria-hidden />
              </LinkButton>
              <a href={copy.source}>{copy.guide}</a>
            </div>
          </div>
        </div>
        <div
          className={s.scene}
          onPointerMove={followCursor}
          onPointerLeave={resetView}
          onPointerCancel={resetView}
        >
          <a
            className={s.laptop}
            href={screenshot}
            target="_blank"
            rel="noopener"
            aria-label={copy.zoom}
          >
            <span className={s.lid}>
              <Image
                unoptimized
                src={screenshot}
                alt={copy.alt}
                loading="eager"
                fetchPriority="low"
                width={1164}
                height={635}
              />
            </span>
            <span className={s.base} aria-hidden="true">
              <span className={s.keyboard} />
              <span className={s.trackpad} />
              <span className={s.edge} />
            </span>
          </a>
        </div>
      </Container>
    </Section>
  );
}
