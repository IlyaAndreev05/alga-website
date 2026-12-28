'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './ui/Action';
import LeadForm from './LeadForm';
import styles from './LeadDialog.module.css';

export default function LeadDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const [title, setTitle] = useState('Связаться с нами');
  useEffect(() => {
    function open(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>('a[data-lead-dialog]');
      const panel = dialog.current;
      if (!link || (link.target && link.target !== '_self') || !panel || panel.open) return;
      panel.showModal();
      event.preventDefault();
      trigger.current = link;
      setTitle(link.textContent?.trim() || 'Связаться с нами');
    }
    // Intercept before Next Link handles in-site fallback URLs.
    document.addEventListener('click', open, true);
    return () => document.removeEventListener('click', open, true);
  }, []);
  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby="lead-dialog-title"
      onClose={() => trigger.current?.focus({ preventScroll: true })}
    >
      <IconButton
        className={styles.close}
        type="button"
        aria-label="Закрыть"
        onClick={() => dialog.current?.close()}
      >
        <X aria-hidden />
      </IconButton>
      <h2 id="lead-dialog-title">{title}</h2>
      <LeadForm key={title} source={/первую партию/i.test(title) ? 'first' : 'final'} details={title} />
    </dialog>
  );
}
