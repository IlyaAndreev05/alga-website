'use client';
import { publicPath } from '@/lib/paths';
import { legalLinks, site } from '@/lib/siteInfo';
import styles from './Footer.module.css';
import { Lights } from './Season';
import { ManagerChat } from './ManagerChat';
import AnalyticsChoice from './AnalyticsChoice';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Calculator, UserRound, Menu, X } from 'lucide-react';
const nav = [
  ['Услуги', '/#s02'],
  ['Кейсы', '/#s09'],
  ['О нас', '/#s22'],
  ['Блог', '/blog'],
  ['Контакты', '/contacts'],
];
const copy = {
  ...site,
  calc: 'Калькулятор',
  lk: 'Личный кабинет',
  menu: 'Меню',
  close: 'Закрыть',
  title: 'Обсудить поставку',
  demo: 'Скопируйте запрос и отправьте его менеджеру в вашем чате.',
  done: 'Закрыть',
  save: 'Скопировать запрос',
  copied: 'Скопировано',
  fallback: 'Выделите текст, чтобы скопировать его',
  city: 'Фулфилмент в Казани',
  legal: 'Персональные данные',
  company: 'О компании',
  services: 'Услуги',
  serviceLinks: [
    ['Поставки FBO', '/fbo'],
    ['Заказы FBS', '/fbs'],
    ['Хранение', '/storage'],
    ['Упаковка', '/packing'],
    ['Прайс-лист', '/prices'],
  ],
  companyLinks: [
    ['Основатели', '/#s22'],
    ['Кейсы и отзывы', '/#s09'],
    ['Блог', '/blog'],
    ['Документы', '/documents'],
    ['Контакты', '/contacts'],
  ],
};
function Logo() {
  return (
    <a className="logo" aria-label={`${copy.brand} ${copy.descriptor}`} href={publicPath('/')}>
      <svg width="128" height="44" viewBox="0 0 128 44" aria-hidden>
        <path fill="none" stroke="var(--orange)" strokeWidth="2.6" strokeLinejoin="round" d="M20 2 37.32 12V32L20 42 2.68 32V12ZM2.68 12 20 22 37.32 12M20 22V42M11.34 7 28.66 17" />
        <g fill="currentColor" letterSpacing="normal">
          <text x="48" y="28" fontSize="35" fontWeight="700" textLength="80" lengthAdjust="spacingAndGlyphs">
            {copy.brand}
          </text>
          <text x="48" y="41" fontSize="11" fontWeight="600" textLength="80" lengthAdjust="spacingAndGlyphs">
            {copy.descriptor}
          </text>
        </g>
      </svg>
    </a>
  );
}
export function Header() {
  const [open, set] = useState(false);
  const shell = useRef<HTMLElement>(null);
  useEffect(() => {
    const header = shell.current;
    if (!header) return;
    header.removeAttribute('data-hidden');
    if (open) return;
    let anchor = window.scrollY;
    function onScroll() {
      const y = Math.max(0, window.scrollY);
      const delta = y - anchor;
      if (y > 100 && Math.abs(delta) < 8) return;
      header?.toggleAttribute('data-hidden', y > 100 && delta > 0);
      anchor = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);
  const actions = (
    <>
      <a onClick={() => set(false)} className="btn hot" href={publicPath('/calculator')} aria-label={copy.calc}>
        <Calculator size={19} />
        <span>{copy.calc}</span>
      </a>
      <a onClick={() => set(false)} href={copy.account} className="btn outline" aria-label={copy.lk}>
        <UserRound size={19} />
        <span>{copy.lk}</span>
      </a>
    </>
  );
  return (
    <header ref={shell} className="shell" onFocus={() => shell.current?.removeAttribute('data-hidden')}>
      <div className="mast wrap">
        <div className="mast-brand">
          <Logo />
          <Lights />
        </div>
        <nav id="site-menu" className={open ? 'open' : ''}>
          {nav.map(([t, h]) => (
            <a key={h} href={publicPath(h)} onClick={() => set(false)}>
              {t}
            </a>
          ))}
          {actions}
        </nav>
        <div className="tools">
          <a className="mast-phone" href={copy.phoneHref}>
            <span>{copy.phone}</span>
            <small>{copy.hours}</small>
          </a>
          {actions}
          <button aria-controls="site-menu" aria-expanded={open} aria-label={copy.menu} className="menu" onClick={() => set(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  const ref = useRef<HTMLDialogElement>(null);
  const [task, set] = useState('');
  const [message, setMessage] = useState(copy.save);
  useEffect(() => {
    const show = (ev: Event) => {
      setMessage(copy.save);
      set(String((ev as CustomEvent).detail));
      ref.current?.showModal();
    };
    window.addEventListener('alga:request', show);
    return () => window.removeEventListener('alga:request', show);
  }, []);
  return (
    <>
      <footer className={styles.footer}>
        <div className={`wrap foot ${styles.content}`}>
          <div className={styles.main}>
            <div className={styles.identity}>
              <Logo />
              <p>{copy.city}</p>
              <a className="btn hot" href={publicPath('/calculator')}>
                <Calculator size={19} aria-hidden />
                {copy.calc}
              </a>
            </div>
            <nav aria-label={copy.services}>
              <h3>{copy.services}</h3>
              {copy.serviceLinks.map(([label, path]) => (
                <a key={path} href={publicPath(path)}>{label}</a>
              ))}
            </nav>
            <nav aria-label={copy.company}>
              <h3>{copy.company}</h3>
              {copy.companyLinks.map(([label, path]) => (
                <a key={path} href={publicPath(path)}>{label}</a>
              ))}
            </nav>
            <div className={styles.contacts}>
              <a className={styles.phone} href={copy.phoneHref}>{copy.phone}</a>
              <p>{copy.hours}</p>
              <a href={`mailto:${copy.email}`}>{copy.email}</a>
              <a className={styles.account} href={copy.account}>
                {copy.lk} <ArrowUpRight size={18} aria-hidden />
              </a>
            </div>
          </div>
          <nav aria-label={copy.legal} className={styles.legal}>
            {legalLinks.map(({ text, path }) => (
              <a key={path} href={publicPath(path)}>{text}</a>
            ))}
            <AnalyticsChoice />
          </nav>
        </div>
      </footer>
      <ManagerChat />
      <dialog ref={ref} onClose={() => set('')}>
        <form method="dialog">
          <button aria-label={copy.close}>
            <X />
          </button>
          <h3>{copy.title}</h3>
          <p style={{ whiteSpace: 'pre-line', overflowWrap: 'anywhere' }}>{task}</p>
          <p>{copy.demo}</p>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(task);
                setMessage(copy.copied);
              } catch {
                setMessage(copy.fallback);
              }
            }}
          >
            {message}
          </button>
          <button>{copy.done}</button>
        </form>
      </dialog>
    </>
  );
}
