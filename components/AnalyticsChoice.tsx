'use client';
import { Button } from '@/components/ui/Action';
import { Heading } from '@/components/ui/Primitives';

import { useEffect, useId, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { analytics } from '@/config/analytics';
import { publicPath } from '@/lib/paths';
import {
  bindMetrics,
  clearPastChoice,
  recordPage,
  saveChoice,
  type AnalyticsState,
} from '@/lib/metrics';
import s from './AnalyticsChoice.module.css';

const text = analytics.text;

export default function AnalyticsChoice() {
  const path = usePathname();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [state, setState] = useState<AnalyticsState>('disabled');
  const [manual, setManual] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [cleanup, setCleanup] = useState<'cleared' | 'clearFailed'>();
  const legal = /^\/(?:cookies|privacy|consent)\/?$/.test(path);
  const automatic = state === 'undecided' && !dismissed && !legal;
  const open = manual || automatic;

  useEffect(() => {
    if (!analytics.enabled) return;
    let previous: AnalyticsState | undefined;
    return bindMetrics((next) => {
      setState(next);
      if (next === 'undecided' && previous !== next) setDismissed(false);
      previous = next;
    });
  }, []);

  useEffect(() => {
    if (analytics.enabled) recordPage(path);
  }, [path]);

  useEffect(() => {
    if (manual) panel.current?.focus({ preventScroll: true });
  }, [manual]);

  useEffect(() => {
    const node = panel.current;
    if (!node || !automatic || manual) return;
    // Keep an automatic notice out of the way of fixed controls and focused elements.
    let frame = 0;
    function position() {
      if (!node) return;
      node.style.removeProperty('--notice-lift');
      const rect = node.getBoundingClientRect();
      let lift = 0;
      const controls = document.querySelectorAll<HTMLElement>(
        'nav, [role="navigation"], [data-analytics-obstacle], form button, output, [role="status"], :focus, button, a[href]',
      );
      for (const control of controls) {
        if (node.contains(control) || control.contains(node)) continue;
        const box = control.getBoundingClientRect();
        if (
          !box.width ||
          !box.height ||
          box.right <= rect.left ||
          box.left >= rect.right ||
          box.top >= rect.bottom ||
          box.bottom <= rect.top - lift
        )
          continue;
        let pinned = false;
        for (
          let parent: HTMLElement | null = control;
          parent && parent !== document.body;
          parent = parent.parentElement
        ) {
          const mode = getComputedStyle(parent).position;
          if (mode === 'fixed' || mode === 'sticky') {
            pinned = true;
            break;
          }
        }
        if (
          pinned ||
          control.matches(':focus, form button, output, [role="status"], [data-analytics-obstacle]')
        ) {
          lift = Math.max(lift, rect.bottom - box.top + 12);
        }
      }
      node.style.setProperty('--notice-lift', `${Math.max(0, Math.min(lift, rect.top - 12))}px`);
    }
    function schedule() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(position);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(node);
    observer.observe(document.body);
    window.addEventListener('resize', schedule);
    window.addEventListener('scroll', schedule, { passive: true });
    document.addEventListener('focusin', schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('focusin', schedule);
      node.style.removeProperty('--notice-lift');
    };
  }, [automatic, manual, path]);

  function close() {
    if (manual) trigger.current?.focus({ preventScroll: true });
    setManual(false);
    setCleanup(undefined);
    setDismissed(true);
  }

  function choose(allowed: boolean) {
    const next = saveChoice(allowed);
    setState(next);
    if (next === 'blocked') {
      setManual(true);
      return;
    }
    close();
  }

  const available = state !== 'disabled' && state !== 'blocked';
  return (
    <div className={s.root} data-analytics-ignore="">
      <Button
        variant="plain"
        ref={trigger}
        className={s.settings}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => (manual ? close() : setManual(true))}
      >
        {text.settings}
      </Button>
      {open && (
        <section
          id={id}
          ref={panel}
          tabIndex={-1}
          aria-labelledby={`${id}-title`}
          className={`${s.panel} ${manual ? s.manual : s.automatic}`}
          onKeyDown={(event) => {
            if (event.key === 'Escape') close();
          }}
        >
          <div className={s.heading}>
            <Heading level={2} id={`${id}-title`}>
              {text.title}
            </Heading>
            <Button variant="plain" className={s.close} onClick={close}>
              {text.close}
            </Button>
          </div>
          <p role="status">{text[state]}</p>
          {!analytics.enabled && (
            <>
              <div className={s.actions}>
                <Button
                  variant="plain"
                  onClick={() => setCleanup(clearPastChoice() ? 'cleared' : 'clearFailed')}
                >
                  {text.clear}
                </Button>
              </div>
              <p role="status">{cleanup && text[cleanup]}</p>
            </>
          )}
          {available && analytics.webvisor && <p>{text.recording}</p>}
          <a className={s.details} href={publicPath('/cookies')} rel="noreferrer">
            {text.more}
          </a>
          {available && (
            <div className={s.actions}>
              {state !== 'allowed' && (
                <Button variant="plain" onClick={() => choose(true)}>
                  {text.accept}
                </Button>
              )}
              {state !== 'denied' && (
                <Button variant="plain" onClick={() => choose(false)}>
                  {state === 'allowed' ? text.withdraw : text.reject}
                </Button>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
