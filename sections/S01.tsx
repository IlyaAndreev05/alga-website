'use client';

import { publicPath } from '@/lib/paths';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import Image from 'next/image';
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
  intro: 'Упакуем товар в Казани. Срок подтвердим с учётом объёма партии и окна приёмки.',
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

function Waves({ paused }: { paused: boolean }) {
  return (
    <div aria-hidden="true" className={styles.waves} data-paused={paused}>
      {[0, 1, 2, 3, 4, 5].map((row) => (
        <svg key={row} viewBox="0 0 3600 210">
          <defs>
            <path id={`wave-${row}`} d={`M0 164 ${'q300 -54 600 0 t600 0 '.repeat(3)}`} />
          </defs>
          {[0, 1, 2].map((index) => (
            <text key={index} textLength="1160" lengthAdjust="spacingAndGlyphs">
              <textPath href={`#wave-${row}`} startOffset={index * 1206.45 + 23}>
                {main.slogan}
              </textPath>
            </text>
          ))}
        </svg>
      ))}
    </div>
  );
}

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
      <span>{main.or}</span>
      <label>
        <em>{main.or} </em>
        {main.email}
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
      {!scene && <Waves paused={paused} />}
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
          <p>
            {!scene ? (
              main.intro
            ) : design ? (
              design.intro
            ) : (
              <>
                {copy.intro} <span>{copy.help}</span>
              </>
            )}
          </p>
        </div>
        <div data-stage="" className={styles.stage} data-ready={ready}>
          <Image
            src={publicPath('/images/duo.webp')}
            className={styles.base}
            alt={scene ? copy.alt : main.alt}
            fill
            unoptimized
            preload
          />
          <Image
            src={publicPath('/images/duo-up.webp')}
            className={styles.smile}
            alt=""
            fill
            unoptimized
            loading="eager"
          />
          <Image
            src={publicPath('/images/duo-up.webp')}
            className={styles.up}
            alt=""
            fill
            unoptimized
            loading="eager"
          />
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
