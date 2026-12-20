'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { usePathname } from 'next/navigation';
import { publicPath } from '@/lib/paths';
import { consent as copy } from '@/config/analytics';
import { clearAnalytics, configured, read, save, stop, visit } from './AnalyticsSession';
import s from './AnalyticsChoice.module.css';

export default function AnalyticsChoice() {
  const path = usePathname();
  const current = useRef(path);
  const [open, setOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [granted, setGranted] = useState(false);
  const [manual, setManual] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open || manual) return;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries)
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      setBusy(visible.size > 0);
    });
    const detect = () =>
      document
        .querySelectorAll('main [data-form],main #s07,main #s08,main .ym-hide-content')
        .forEach((el) => observer.observe(el));
    const updates = new MutationObserver(detect);
    updates.observe(document.body, { subtree: true, childList: true });
    detect();
    return () => {
      observer.disconnect();
      updates.disconnect();
    };
  }, [open, manual, path]);
  const dismissed = useRef(false);

  useEffect(() => {
    current.current = path;
    visit(path);
  }, [path]);

  useEffect(() => {
    let timer: number;
    function sync(event?: PageTransitionEvent | StorageEvent) {
      if (event && 'key' in event && event.key && event.key !== copy.key) return;
      clearTimeout(timer);
      const d = read();
      setGranted(!!d?.allowed);
      setManual(false);
      if (d) {
        timer = window.setTimeout(
          sync,
          Math.min(2_000_000_000, Math.max(1, d.at + copy.days * 86400000 - Date.now())),
        );
        dismissed.current = false;
      }
      setOpen(!d && !dismissed.current);
      if (d?.allowed) visit(current.current, !!event && 'persisted' in event && event.persisted);
      else {
        const restart = stop();
        clearAnalytics();
        if (restart) location.reload();
      }
    }
    function check() {
      if (!document.hidden && !read()) sync();
    }
    sync();
    addEventListener('storage', sync);
    addEventListener('pageshow', sync);
    const changed = () => sync();
    addEventListener('alga:choice', changed);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearTimeout(timer);
      removeEventListener('storage', sync);
      removeEventListener('pageshow', sync);
      removeEventListener('alga:choice', changed);
      document.removeEventListener('visibilitychange', check);
      stop();
    };
  }, []);

  function choose(value: boolean) {
    dismissed.current = false;
    const saved = save(value);
    setBlocked(!saved);
    window.dispatchEvent(new Event('alga:choice'));
  }
  return (
    <>
      <button
        className={s.settings}
        type="button"
        aria-expanded={open}
        onClick={() => {
          setOpen(true);
          setManual(true);
        }}
      >
        {copy.settings}
      </button>
      {open &&
        createPortal(
          <aside
            aria-labelledby="analytics-title"
            className={s.panel}
            data-inline={!manual && (busy || /^\/(cookies|privacy|consent)\/?$/.test(path))}
          >
            <button
              type="button"
              className={s.close}
              aria-label={copy.close}
              onClick={() => {
                dismissed.current = true;
                setOpen(false);
              }}
            >
              ×
            </button>
            <h2 id="analytics-title">{copy.title}</h2>
            <p>
              {blocked ? copy.blocked : configured() ? copy.explain : copy.preview}{' '}
              <a href={publicPath('/cookies/')}>{copy.cookies}</a>
            </p>
            {!blocked && (
              <div className={s.actions}>
                <button type="button" onClick={() => choose(true)}>
                  {copy.allow}
                </button>
                <button type="button" onClick={() => choose(false)}>
                  {granted ? copy.withdraw : copy.refuse}
                </button>
              </div>
            )}
          </aside>,
          document.body,
        )}
    </>
  );
}
