'use client';
import { publicPath } from '@/lib/paths';
import { Lights, Preview } from './Season';
import { ManagerChat } from './ManagerChat';
import styles from './Tree.module.css';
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
    <a className="logo" href={publicPath('/')}>
      <svg width="40" height="44" viewBox="0 0 40 44" aria-hidden>
        <path fill="var(--orange)" d="M20 1 39 11V33L20 43 1 33V11Z" />
        <path stroke="var(--ink)" strokeWidth="2" fill="none" d="m1 11 19 10 19-10M20 21v22" />
        <path fill="var(--ink)" d="m8 7 19 10v8l5-3v-8L13 4Z" />
      </svg>
      {copy.brand}
    </a>
  );
}
export function Header() {
  const [open, set] = useState(false);
  return (
    <header className="shell">
      <div className="mast wrap">
        <Logo />
        <nav className={open ? 'open' : ''}>
          {nav.map(([t, h]) => (
            <a key={h} href={publicPath(h)} onClick={() => set(false)}>
              {t}
            </a>
          ))}
        </nav>
        <div className="tools">
          <Lights />
          <a className={`btn hot ${styles.calc}`} href={publicPath('/calculator')} aria-label={copy.calc}>
            <Calculator size={19} />
            <span>{copy.calc}</span>
          </a>
          <a href="https://app.mpfit.ru/" className="btn light" aria-label={copy.lk}>
            <UserRound size={19} />
            <span>{copy.lk}</span>
          </a>
          <button aria-expanded={open} aria-label={copy.menu} className="menu" onClick={() => set(!open)}>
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
      <Preview />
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
