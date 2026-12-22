'use client';

import { TypeWaves } from './TypeWaves';
import { publicPath } from '@/lib/paths';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useState, type FormEvent } from 'react';
import styles from './S01.module.css';

import poster from './poster.module.css';
import split from './split.module.css';
import trial from './trial.module.css';

const orange = {
  poster: {
    style: poster.variant,
    lines: ['Вы продаёте.', 'Мы отгружаем.'],
    intro: 'Фулфилмент в Казани для Wildberries и Ozon.',
  },
  split: {
    style: split.variant,
    lines: ['Вы пришли', 'продавать', 'или рулить', 'складом?'],
    intro: 'Берём на себя упаковку и отгрузку на Wildberries и Ozon в Казани.',
  },
  trial: {
    style: trial.variant,
    lines: ['Первая', 'поставка по', 'себестоимости'],
    intro: 'Фулфилмент в Казани • Для новых клиентов',
  },
};
export type Scene = 'day' | 'night' | 'brand' | keyof typeof orange;

const copy = {
  brand: 'АЛГА',
  offer: 'Для новых клиентов',
  lead: 'Вы продаёте.',
  title: 'Мы упаковываем',
  end: 'и отгружаем',
  intro: 'Фулфилмент в Казани для Wildberries и Ozon.',
  help: 'Алмаз и Ильнур помогут разобраться с вашей поставкой.',
  alt: 'Алмаз и Ильнур у коробки с этикеткой для описания поставки',
  heading: 'Ваша поставка',
  product: 'Товар',
  example: 'Футболки',
  amount: 'Штук',
  sample: '100',
  submit: 'Обсудить поставку',
  invalid: 'Укажите название товара',
  units: 'шт.',
};

const main = {
  lines: ['Примем и отгрузим', 'ваш товар', 'на маркетплейс', 'за 24 часа'],
  alt: 'Алмаз и Ильнур, основатели АЛГА, у коробки с формой заявки',
  heading: 'Как с вами связаться?',
  phone: 'Телефон',
  email: 'Почта',
  or: 'или',
  phoneSample: '+7 900 000-00-00',
  emailSample: 'mail@example.ru',
  submit: 'Начать поставки',
  error: 'Проверьте телефон или почту',
  request: 'Хочу начать поставки на маркетплейс. Свяжитесь со мной.',
  slogan: 'АЛГА • ВПЕРЁД •',
  pause: 'Остановить движение фона',
  resume: 'Возобновить движение фона',
};

function contacts(form: HTMLFormElement) {
  const phone = (form.elements.namedItem('hero-phone') as HTMLInputElement).value.trim();
  const email = form.elements.namedItem('hero-email') as HTMLInputElement;
  const number = phone.replace(/[() .-]/g, '');
  return [
    /^(?:[78]?\d{10}|\+[1-9]\d{9,14})$/.test(number) && phone,
    email.validity.valid && /@[^@]+\.[^@.]+$/.test(email.value) && email.value,
  ].filter(Boolean);
}

function ContactForm({ onReady }: { onReady: (ready: boolean) => void }) {
  const [error, setError] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const valid = contacts(form);
    onReady(Boolean(valid.length));
    setError(!valid.length);
    if (!valid.length) {
      const fields = Array.from(form.querySelectorAll('input'));
      (fields.find((field) => field.value) ?? fields[0]).focus();
      return;
    }
    const detail = [main.request, ...valid].join('\n');
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }

  return (
    <form
      className={styles.contact}
      aria-label={main.heading}
      noValidate
      onSubmit={submit}
      onInput={(event) => {
        setError(false);
        onReady(Boolean(contacts(event.currentTarget).length));
      }}
    >
      <strong>{main.heading}</strong>
      <label>
        {main.phone}
        <input
          id="hero-phone"
          type="tel"
          autoComplete="tel"
          placeholder={main.phoneSample}
          maxLength={24}
          aria-invalid={error}
          aria-describedby={error ? 'hero-error' : undefined}
        />
      </label>
      <label>
        {main.or} {main.email}
        <input
          id="hero-email"
          type="email"
          autoComplete="email"
          placeholder={main.emailSample}
          maxLength={254}
          aria-invalid={error}
          aria-describedby={error ? 'hero-error' : undefined}
        />
      </label>
      <button type="submit" className="btn">
        {main.submit}
        <ArrowUpRight size={20} aria-hidden />
      </button>
      {error && (
        <small id="hero-error" role="alert">
          {main.error}
        </small>
      )}
    </form>
  );
}

export default function S01({ scene }: { scene?: Scene }) {
  const design = scene === 'poster' || scene === 'split' || scene === 'trial' ? orange[scene] : null;
  const [paused, setPaused] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(false);
  const activate = () => setActive(true);

  function validate(form: HTMLFormElement) {
    const product = form.elements.namedItem('hero-product') as HTMLInputElement;
    product.setCustomValidity(product.value.trim() ? '' : copy.invalid);
    const valid = !form.matches(':invalid');
    setReady(valid);
    return valid;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!validate(form)) {
      form.reportValidity();
      return;
    }
    const product = form.elements.namedItem('hero-product') as HTMLInputElement;
    const amount = form.elements.namedItem('hero-amount') as HTMLInputElement;
    const detail = `${product.value.trim()}, ${amount.value} ${copy.units}`;
    window.dispatchEvent(new CustomEvent('alga:request', { detail }));
  }

  return (
    <section
      id="s01"
      data-scene={scene}
      data-warehouse={scene && !design ? '' : undefined}
      className={`section ${styles.hero} ${scene ? (design?.style ?? '') : styles.main}`}
    >
      {!scene && <TypeWaves paused={paused} text={main.slogan} />}
      <svg width="0" height="0" aria-hidden="true" className={styles.key}>
        <defs>
          {/* Key out the saturated orange studio backdrop without swapping portraits. */}
          <filter id="studio-key" colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -15 0 15 1 13" />
          </filter>
        </defs>
      </svg>
      <div data-frame="" className={styles.frame}>
        {scene === 'poster' && (
          <span data-word="" aria-hidden="true">
            {copy.brand}
          </span>
        )}
        <div data-intro="" className={`wrap ${styles.intro}`}>
          {scene === 'trial' && <span data-sticker="">{copy.offer}</span>}
          <h1>
            {!scene ? (
              main.lines.map((line) => <span key={line}>{line} </span>)
            ) : design ? (
              design.lines.map((line) => <span key={line}>{line} </span>)
            ) : (
              <>
                <span>{copy.lead}</span> {copy.title} <span>{copy.end}</span>
              </>
            )}
          </h1>
          {scene && (
            <p>
              {design ? design.intro : (
                <>
                  {copy.intro} <span>{copy.help}</span>
                </>
              )}
            </p>
          )}
        </div>
        <div
          data-stage=""
          className={styles.stage}
          data-ready={ready}
          onPointerEnter={activate}
          onPointerDown={activate}
          onFocusCapture={activate}
          style={{
            '--box-image': `url("${publicPath('/images/duo.webp')}")`,
            '--box-small': `url("${publicPath('/images/duo-960.webp')}")`,
          } as CSSProperties}
        >
          <picture>
            <source media="(max-width: 560px)" srcSet={publicPath('/images/duo-960.webp')} />
            <img
              src={publicPath('/images/duo.webp')}
              className={styles.base}
              alt={scene ? copy.alt : main.alt}
              fetchPriority="high"
              decoding="async"
            />
          </picture>
          {(active || ready) && [styles.smile, styles.up].map(layer => (
            <picture key={layer}>
              <source media="(max-width: 560px)" srcSet={publicPath('/images/duo-up-960.webp')} />
              <img src={publicPath('/images/duo-up.webp')} className={layer} alt="" decoding="async" />
            </picture>
          ))}
          {!scene ? (
            <ContactForm onReady={setReady} />
          ) : (
            <form
              className={styles.label}
              onInput={(e) => validate(e.currentTarget)}
              onSubmit={submit}
              autoComplete="off"
              aria-label={copy.heading}
            >
              <strong>{copy.heading}</strong>
              <label>
                {copy.product}
                <input id="hero-product" placeholder={copy.example} maxLength={70} required />
              </label>
              <label>
                {copy.amount}
                <input
                  id="hero-amount"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  placeholder={copy.sample}
                  required
                />
              </label>
              <button type="submit" className="btn">
                {copy.submit}
                <ArrowUpRight size={20} aria-hidden />
              </button>
            </form>
          )}
        </div>
      </div>
      {!scene && (
        <button
          className={styles.motion}
          aria-label={paused ? main.resume : main.pause}
          onClick={() => setPaused(!paused)}
        >
          {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
        </button>
      )}
    </section>
  );
}
