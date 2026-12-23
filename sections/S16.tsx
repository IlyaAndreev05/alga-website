'use client';

import { useState, useRef, type FormEvent } from 'react';
import { copy } from '@/config/content/S16';
import { publicPath } from '@/lib/paths';
import Direct from '@/components/Direct';
import PackingTape from './PackingTape';
import s from './S16.module.css';

export default function S16() {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const attempt = useRef({ payload: '', key: '' });
  async function prepareEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) || '').trim();
    const body = [
      'Заявка на подбор упаковки',
      `Ссылка на товар: ${text('link')}`,
      `Размеры, см: ${text('length')} × ${text('width')} × ${text('height')}`,
      `Тираж, шт.: ${text('batch')}`,
      `Хрупкий товар: ${data.has('fragile') ? 'да' : 'нет'}`,
      `Что важно защитить: ${text('protection') || 'не указано'}`,
    ].join('\n');
    const contact = text('contact');
    const payload = JSON.stringify({ form_id: 'packaging', block: 'Подбор упаковки', cta: 'Отправить заявку на упаковку', contact, contact_type: contact.includes('@') ? 'email' : 'phone',
      path: window.location.pathname, details: body, website: '', consent: data.has('consent'),
      consent_version: process.env.NEXT_PUBLIC_LEADS_CONSENT_VERSION });
    if (attempt.current.payload !== payload) attempt.current = { payload, key: crypto.randomUUID() };
    setBusy(true);
    setStatus('');
    try {
      const response = await fetch(publicPath('/api/leads/'), { method: 'POST', headers: {
        'Content-Type': 'application/json', 'Idempotency-Key': attempt.current.key,
      }, body: payload });
      if (response.status !== 202) {
        setStatus(response.status === 400 ? 'Проверьте телефон или email и данные заявки.' : 'Не удалось отправить заявку. Попробуйте позже.');
        return;
      }
      form.reset();
      attempt.current = { payload: '', key: '' };
      setStatus('Заявка принята в обработку.');
    } catch { setStatus('Не удалось отправить заявку. Проверьте соединение.'); }
    finally { setBusy(false); }
  }

  return <section id="s16" className={`section ${s.band}`}>
    <div className={`wrap ${s.grid}`}>
      <div><h2>{copy.title}</h2><p>{copy.intro}</p><p>Пришлите ссылку на товар — покажем, как его упаковать, и подготовим задание на образец.</p><Direct /><PackingTape /></div>
      <form className={s.sheet} onSubmit={prepareEmail}>
        <h3>Задание на образец упаковки</h3>
        <label><span>Ссылка на общедоступную карточку товара <b className={s.required}>*</b></span><input name="link" type="url" pattern="https?://.+" maxLength={1000} placeholder="https://…" required /></label>
        <div className={s.measures}>
          {[['length', 'Длина, см'], ['width', 'Ширина, см'], ['height', 'Высота, см'], ['batch', 'Тираж, шт.']].map(([name, label]) => <label key={name}><span>{label} <b className={s.required}>*</b></span><input name={name} type="number" min={name === 'batch' ? 1 : 0.01} step={name === 'batch' ? 1 : 'any'} required /></label>)}
        </div>
        <label>Что важно защитить?<input name="protection" maxLength={200} placeholder="Например, ручку кружки" /></label>
        <label className={s.check}><input name="fragile" type="checkbox" /> Хрупкий товар</label>
        <label><span>Телефон или email <b className={s.required}>*</b></span><input name="contact" maxLength={254} required autoComplete="off" /></label>
        <label className={s.check}><input name="consent" type="checkbox" required /><span>Согласен на <a href={publicPath('/consent/')}>обработку персональных данных</a> <b className={s.required}>*</b></span></label>
        {status && <p role="status">{status}</p>}
        <button type="submit" className="btn hot" disabled={busy || process.env.NEXT_PUBLIC_LEADS_ENABLED !== '1'}>{busy ? 'Отправляем…' : 'Отправить заявку на упаковку'}</button>
      </form>
    </div>
  </section>;
}
