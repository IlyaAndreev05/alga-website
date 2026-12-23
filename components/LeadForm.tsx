'use client';

import { useId, useRef, useState, type FormEvent } from 'react';
import { site } from '@/config/site';
import { publicPath } from '@/lib/paths';
import styles from './LeadForm.module.css';

const sources = {
  calculator: { path: '/calculator/', block: 'Расчёт стоимости', cta: 'Отправить расчёт' },
  first: { path: '/', block: 'Первая партия', cta: 'Отправить заявку' },
  hero: { path: '/', block: 'Первый экран', cta: 'Получить консультацию' },
  partners: { path: '/partners/', block: 'Партнёрам', cta: 'Оставить заявку' },
  final: { path: '/', block: 'Финальный блок', cta: 'Оставить заявку' },
} as const;

export default function LeadForm({ source = 'hero', details = '' }: { source?: keyof typeof sources; details?: string }) {
  const id = useId();
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Array<{ field: 'contact' | 'consent'; text: string }>>([]);
  const [sending, setSending] = useState(false);
  const pending = useRef(false);
  const attempt = useRef<{ payload: string; key: string } | null>(null);
  const version = process.env.NEXT_PUBLIC_LEADS_CONSENT_VERSION || '';
  const enabled = process.env.NEXT_PUBLIC_LEADS_ENABLED === '1' && /^[A-Za-z0-9._-]{1,48}$/.test(version);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!enabled || pending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const contact = String(data.get('contact') || '').trim();
    const contactType = contact.includes('@') ? 'email' : 'phone';
    const email = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,63}$/i;
    const digits = contact.replace(/\D/g, '');
    const nextErrors: typeof errors = [];
    if (contactType === 'email' ? contact.length > 254 || contact.split('@')[0].length > 64 || !email.test(contact) : contact.length > 32 || !/^\+?[0-9 ()-]+$/.test(contact) || digits.length < 10 || digits.length > 15) {
      nextErrors.push({ field: 'contact', text: 'Укажите корректный телефон или email.' });
    }
    if (!data.get('consent')) nextErrors.push({ field: 'consent', text: 'Необходимо согласие на обработку персональных данных.' });
    setErrors(nextErrors);
    if (nextErrors.length) return;
    const payload = JSON.stringify({ form_id: source, ...sources[source], path: window.location.pathname, details, contact_type: contactType, contact, consent: true, consent_version: version, website: '' });
    if (!attempt.current || attempt.current.payload !== payload) attempt.current = { payload, key: crypto.randomUUID() };
    pending.current = true;
    setSending(true);
    setMessage('');
    try {
      const response = await fetch(publicPath('/api/leads/'), { method: 'POST', headers: { 'Content-Type': 'application/json', 'Idempotency-Key': attempt.current.key }, body: payload });
      if (response.status !== 202) throw new Error('not accepted');
      setMessage('Заявка принята в обработку.');
      form.reset();
      attempt.current = null;
    } catch {
      setMessage(`Не удалось отправить заявку. Позвоните ${site.phone} или напишите ${site.email}.`);
    } finally { pending.current = false; setSending(false); }
  }

  return <form className={`${styles.form} ${source === 'hero' ? styles.hero : ''}`} onSubmit={submit} noValidate>
    {source !== 'final' && source !== 'first' && <strong>{source === 'calculator' ? 'Обсудить расчёт' : 'Получить консультацию'}</strong>}
    <label htmlFor={`${id}-contact`}>Телефон или email <span>*</span></label>
    <input id={`${id}-contact`} name="contact" autoComplete="off" required maxLength={254} placeholder="Телефон или email" aria-invalid={errors.some(error => error.field === 'contact')} aria-describedby={errors.some(error => error.field === 'contact') ? `${id}-contact-error` : undefined} onChange={() => setErrors(current => current.filter(error => error.field !== 'contact'))} />
    {errors.filter(error => error.field === 'contact').map(error => <p id={`${id}-contact-error`} role="alert" key={error.field}>{error.text}</p>)}
    <label className={styles.consent}><input type="checkbox" name="consent" required aria-invalid={errors.some(error => error.field === 'consent')} aria-describedby={errors.some(error => error.field === 'consent') ? `${id}-consent-error` : undefined} onChange={() => setErrors(current => current.filter(error => error.field !== 'consent'))} /> <span>Согласен на <a href={publicPath('/consent/')}>обработку персональных данных</a> <b>*</b></span></label>
    {errors.filter(error => error.field === 'consent').map(error => <p id={`${id}-consent-error`} role="alert" key={error.field}>{error.text}</p>)}
    <button className="btn hot" type="submit" disabled={!enabled || sending}>{sending ? 'Отправляем…' : sources[source].cta}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
