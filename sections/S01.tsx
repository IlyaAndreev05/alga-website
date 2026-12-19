'use client';

import { ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import styles from './S01.module.css';

const copy = {
  lead: 'Вы продаёте.',
  title: 'Мы упаковываем',
  end: 'и отгружаем',
  intro: 'Фулфилмент в Казани для Wildberries и Ozon.',
  help: 'Алмаз и Ильнар помогут разобраться с вашей поставкой.',
  alt: 'Алмаз и Ильнар у коробки с этикеткой для описания поставки',
  heading: 'Ваша поставка',
  product: 'Товар',
  example: 'Футболки',
  amount: 'Штук',
  sample: '100',
  submit: 'Обсудить поставку',
  invalid: 'Укажите название товара',
  units: 'шт.',
};

export default function S01({ scene }: { scene?: 'day' | 'night' | 'brand' }) {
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
    <section id="s01" data-scene={scene} className={`section ${styles.hero}`}>
      {scene && (
        <svg width="0" height="0" aria-hidden="true" className={styles.key}>
          <defs>
            {/* Key out the saturated orange studio backdrop without swapping portraits. */}
            <filter id="studio-key" colorInterpolationFilters="sRGB" x="0%" y="0%" width="100%" height="100%">
              <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  -15 0 15 1 13" />
            </filter>
          </defs>
        </svg>
      )}
      <div className={styles.frame}>
        <div className={`wrap ${styles.intro}`}>
          <h1>
            <span>{copy.lead}</span> {copy.title} <span>{copy.end}</span>
          </h1>
          <p>
            {copy.intro} <span>{copy.help}</span>
          </p>
        </div>
        <div className={styles.stage} data-ready={ready}>
          <Image src="/images/duo.webp" className={styles.base} alt={copy.alt} fill unoptimized preload />
          <Image
            src="/images/duo-up.webp"
            className={styles.smile}
            alt=""
            fill
            unoptimized
            loading="eager"
          />
          <Image src="/images/duo-up.webp" className={styles.up} alt="" fill unoptimized loading="eager" />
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
        </div>
      </div>
    </section>
  );
}
