'use client';

import { useEffect, useRef, useState } from 'react';
import LeadForm from './LeadForm';
import styles from './LeadDialog.module.css';

export default function LeadDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState('Связаться с нами');
  useEffect(() => {
    function open(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a.btn[href^="tel:"]');
      if (!link || dialog.current?.open) return;
      event.preventDefault();
      setTitle(link.textContent?.trim() || 'Связаться с нами');
      dialog.current?.showModal();
    }
    document.addEventListener('click', open);
    return () => document.removeEventListener('click', open);
  }, []);
  return <dialog ref={dialog} className={styles.dialog} aria-labelledby="lead-dialog-title" onClick={(event) => {
    if (event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.currentTarget.close();
  }}>
    <button className={styles.close} type="button" aria-label="Закрыть" onClick={() => dialog.current?.close()}>×</button>
    <h2 id="lead-dialog-title">{title}</h2>
    <LeadForm key={title} source={/первую партию/i.test(title) ? 'first' : 'final'} details={title} />
  </dialog>;
}
