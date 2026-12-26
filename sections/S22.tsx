'use client';
import { IconButton, Button } from '@/components/ui/Action';
import { Section, Container } from '@/components/ui/Primitives';
import { trackGoal } from '@/lib/metrics';
import { labels } from '@/config/content/S22';

import { publicPath } from '@/lib/paths';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Pause, Play, X } from 'lucide-react';
import s from './S22.module.css';

const rows = [1, 2, 3, 4, 5];
const repeats = [1, 2, 3, 4];

export default function S22() {
  const scene = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!scene.current) return;
    const observer = new IntersectionObserver((entries) =>
      setVisible(entries[entries.length - 1].isIntersecting),
    );
    observer.observe(scene.current);
    return () => observer.disconnect();
  }, []);

  return (
    <Section id="s22" className={s.section}>
      <Container className={s.heading}>
        <h2>{labels.title}</h2>
        <p>{labels.intro}</p>
        <IconButton
          className={s.motion}
          aria-label={paused ? labels.resumeRows : labels.pauseRows}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        </IconButton>
      </Container>
      <div ref={scene} className={s.scene} data-moving={visible && !paused}>
        <div className={s.names} aria-hidden="true">
          {rows.map((row) => (
            <div className={s.row} key={row}>
              {repeats.map((copy) => (
                <div key={copy}>
                  {labels.names.map((name) => (
                    <span key={name}>{name}</span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
        <Image
          className={s.photo}
          loading="eager"
          fetchPriority="low"
          unoptimized
          width={1536}
          height={1024}
          src={publicPath('/images/team.webp')}
          alt={labels.founders}
        />
        <Button
          variant="plain"
          ref={trigger}
          className={s.play}
          aria-label={labels.watch}
          aria-haspopup="dialog"
          onClick={() => {
            dialog.current?.showModal();
            void video.current?.play().catch(() => {
              // Native controls remain available if playback is blocked.
            });
          }}
        >
          <span className={s.icon}>
            <Play fill="currentColor" aria-hidden />
          </span>
          <span>{labels.watch}</span>
        </Button>
      </div>
      <dialog
        className={s.dialog}
        ref={dialog}
        aria-label={labels.video}
        onClose={() => {
          if (video.current) {
            video.current.pause();
            video.current.currentTime = 0;
          }
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        <IconButton
          className={s.close}
          aria-label={labels.close}
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden />
        </IconButton>
        <video
          ref={video}
          onPlay={() => trackGoal('warehouse_video_start')}
          onEnded={() => trackGoal('warehouse_video_complete')}
          controls
          playsInline
          preload="none"
          aria-label={labels.video}
          poster={publicPath('/video/intro.webp')}
          src={publicPath('/video/intro.mp4')}
        />
      </dialog>
    </Section>
  );
}
