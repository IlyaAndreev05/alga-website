'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Copy, MessageCircleMore, X } from 'lucide-react';
import styles from './ManagerChat.module.css';

const copy = {
  title: 'Чат с менеджером',
  up: 'Вернуться наверх',
  close: 'Закрыть чат',
  greeting: 'Здравствуйте! Что за товар и сколько штук планируете отправить?',
  replies: [
    ['Стоимость', 'Сколько будет стоить обработка партии?'],
    ['Сроки', 'Как быстро сможете подготовить поставку?'],
    ['Въезд', 'Подскажите адрес склада и координаты ворот.'],
  ],
  hint: 'Скопируйте текст и отправьте его менеджеру в своём мессенджере.',
  label: 'Сообщение',
  example: 'Здравствуйте! Сколько стоит упаковка 300 футболок для Ozon?',
  action: 'Скопировать текст',
  copied: 'Текст скопирован',
  fallback: 'Скопируйте выделенный текст вручную',
};

export function ManagerChat() {
  const panel = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [calculator, setCalculator] = useState(false);

  function open() {
    setStatus('');
    panel.current?.showModal();
  }

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 160);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('alga:chat', open);
    // Leave room for the calculator's sticky total on small screens.
    const section = document.getElementById('s08');
    const observer = new IntersectionObserver(([entry]) => setCalculator(entry.isIntersecting));
    if (section) observer.observe(section);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('alga:chat', open);
    };
  }, []);

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(draft.trim());
      setStatus(copy.copied);
    } catch {
      field.current?.focus();
      field.current?.select();
      setStatus(copy.fallback);
    }
  }

  return (
    <>
      <div className={styles.dock} data-calculator={calculator}>
        {scrolled && (
          <button
            aria-label={copy.up}
            title={copy.up}
            onClick={() => {
              document.querySelector<HTMLElement>('.mast .logo')?.focus({ preventScroll: true });
              window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
            }}
          >
            <ArrowUp aria-hidden />
          </button>
        )}
        <button aria-label={copy.title} title={copy.title} aria-haspopup="dialog" onClick={open}>
          <MessageCircleMore size={26} aria-hidden />
        </button>
      </div>
      <dialog className={styles.panel} ref={panel} aria-labelledby="manager-title">
        <div>
          <h3 id="manager-title">{copy.title}</h3>
          <button aria-label={copy.close} onClick={() => panel.current?.close()}><X aria-hidden /></button>
        </div>
        <section className="development-preview">
          <div inert>
            <p className={styles.bubble} id="manager-greeting">{copy.greeting}</p>
            <div className={styles.replies}>
              {copy.replies.map(([label, message]) => (
                <button
                  key={label}
                  onClick={() => {
                    setDraft((text) => text.trim() ? text + '\n' + message : message);
                    setStatus('');
                    field.current?.focus();
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
            <textarea
              ref={field}
              rows={3}
              aria-label={copy.label}
              aria-describedby="manager-greeting manager-hint"
              placeholder={copy.example}
              value={draft}
              onChange={(event) => {
                setDraft(event.target.value);
                setStatus('');
              }}
            />
            <button className="btn hot" disabled={!draft.trim()} onClick={copyDraft}>
              <Copy size={18} aria-hidden />
              {copy.action}
            </button>
            <p id="manager-hint">{copy.hint}</p>
            <p role="status">{status}</p>
          </div>
          <strong role="status">В разработке</strong>
        </section>
      </dialog>
    </>
  );
}
