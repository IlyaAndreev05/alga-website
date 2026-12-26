'use client';
import { ChoiceGroup } from '@/components/ui/ChoiceGroup';
import { Container, Heading, Section } from '@/components/ui/Primitives';
import Image from 'next/image';
import { publicPath } from '@/lib/paths';
import { tour, films } from '@/config/content/S21';

import { useState } from 'react';
import { preload } from 'react-dom';
import s from './S21.module.css';

function photoPath(file: string) {
  return publicPath('/images/' + file + '.webp');
}

export default function S21() {
  const [zone, setZone] = useState(0);
  const [, caption, photos] = tour.zones[zone];
  for (const [, , files] of tour.zones) {
    for (const { file } of files) preload(photoPath(file), { as: 'image', fetchPriority: 'low' });
  }
  return (
    <Section id="s21">
      <Container className={s.layout}>
        <Heading level={2}>{tour.title}</Heading>
        <p>{tour.intro}</p>
        <ChoiceGroup
          className={s.zones}
          label={tour.label}
          options={tour.zones.map(([name]) => name)}
          value={zone}
          onChange={setZone}
        />
        <figure className={s.scene}>
          <div className={s.photos}>
            {photos.map(({ file, alt, width, height }) => (
              <Image
                key={file}
                unoptimized
                src={photoPath(file)}
                width={width}
                height={height}
                alt={alt}
                loading="eager"
              />
            ))}
          </div>
          <figcaption aria-live="polite">{caption}</figcaption>
        </figure>
      </Container>
    </Section>
  );
}

export function WarehouseFilms() {
  return (
    <section aria-label="Видео о работе склада">
      <Container className={s.stories}>
        <Heading level={2}>Один день на складе</Heading>
        {films.map(({ file, title, text }) => (
          <article key={file}>
            <video
              controls
              playsInline
              preload="none"
              aria-label={title}
              poster={publicPath('/video/' + file + '.webp')}
              src={publicPath('/video/' + file + '.mp4')}
              onPlay={(event) => {
                const video = event.currentTarget;
                video
                  .closest('section')
                  ?.querySelectorAll('video')
                  .forEach((item) => {
                    if (item !== video) item.pause();
                  });
              }}
            />
            <Heading level={3}>{title}</Heading>
            <details>
              <summary>Читать расшифровку</summary>
              <p>{text}</p>
            </details>
          </article>
        ))}
      </Container>
    </section>
  );
}
