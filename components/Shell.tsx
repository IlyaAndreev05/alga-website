'use client';
import { publicPath } from '@/lib/paths';
import { Lights } from './Season';
import { ManagerChat } from './ManagerChat';
import { useEffect, useRef, useState } from 'react';
import { Calculator, UserRound, Menu, X } from 'lucide-react';
const nav = [
  ['Услуги', '/#s02'],
  ['Кейсы', '/#s09'],
  ['О нас', '/#s22'],
  ['Блог', '/blog'],
  ['Контакты', '/contacts'],
];
const copy = {
  brand: 'АЛГА',
  descriptor: 'ФУЛФИЛМЕНТ',
  phone: '8 800 555 35 35',
  phoneHref: 'tel:+78005553535',
  hours: 'Пн–Сб 8:00–20:00',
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
  foot: [
    ['Обработка данных', '/privacy'],
    ['Тарифы', '/prices'],
    ['Документы', '/documents'],
    ['Вопросы', '/#s30'],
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
  const actions = (
    <>
      <a onClick={() => set(false)} className="btn hot" href={publicPath('/calculator')} aria-label={copy.calc}>
        <Calculator size={19} />
        <span>{copy.calc}</span>
      </a>
      <a onClick={() => set(false)} href="https://app.mpfit.ru/" className="btn light" aria-label={copy.lk}>
        <UserRound size={19} />
        <span>{copy.lk}</span>
      </a>
    </>
  );
  return (
    <header className="shell">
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
      <footer className="wrap foot">
        <Logo />
        {copy.foot.map(([t, h]) => (
          <a key={h} href={publicPath(h)}>
            {t}
          </a>
        ))}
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
