'use client';
import { publicPath } from '@/lib/paths';
import { legalLinks, shell as copy, nav } from '@/lib/siteInfo';
import styles from './Footer.module.css';
import { Lights } from './Season';
import AnalyticsChoice from './AnalyticsChoice';
import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Calculator, UserRound, Menu, X } from 'lucide-react';
function Logo() {
  return (
    <a className="logo" aria-label={`${copy.brand} ${copy.descriptor}`} href={publicPath('/')}>
      <svg width="128" height="44" viewBox="0 0 160 44" aria-hidden>
        <path fill="none" stroke="var(--orange)" strokeWidth="2.6" strokeLinejoin="round" d="M20 2 37.32 12V32L20 42 2.68 32V12ZM2.68 12 20 22 37.32 12M20 22V42M11.34 7 28.66 17" />
        <g fill="currentColor" letterSpacing="normal">
          <text x="48" y="28" fontSize="35" fontWeight="700" textLength="111" lengthAdjust="spacingAndGlyphs">
            {copy.brand}
          </text>
          <text x="48" y="41" fontSize="11" fontWeight="600" textLength="111" lengthAdjust="spacingAndGlyphs">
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
    if (open) {
      header.querySelector<HTMLElement>('nav a')?.focus({preventScroll:true});
      const closeOutside = (event: Event) => {
        if (event.target instanceof Node && !header.contains(event.target)) set(false);
      };
      document.addEventListener('pointerdown', closeOutside);
      document.addEventListener('focusin', closeOutside);
      return () => {
        document.removeEventListener('pointerdown', closeOutside);
        document.removeEventListener('focusin', closeOutside);
      };
    }
    let anchor = window.scrollY;
    const distance = header.offsetHeight * 0.8;
    function onScroll() {
      const y = Math.max(0, window.scrollY);
      const hidden = header?.hasAttribute('data-hidden');
      anchor = hidden ? Math.max(anchor,y) : Math.min(anchor,y);
      if (y <= distance || Math.abs(y - anchor) >= distance) {
        header?.toggleAttribute('data-hidden', y > distance && y > anchor);
        anchor = y;
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);
  const actions = (
    <>
      <a onClick={() => set(false)} className="btn hot" data-cta="calculate" href={publicPath('/calculator')} aria-label={copy.calc}>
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
    <header onKeyDown={event => {
      if (open && event.key === 'Escape') {
        set(false);
        shell.current?.querySelector<HTMLButtonElement>('.menu')?.focus({preventScroll:true});
      }
    }} ref={shell} className="shell" onFocus={() => shell.current?.removeAttribute('data-hidden')}>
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
          <button aria-controls="site-menu" aria-expanded={open} aria-label={open ? copy.close : copy.menu} className="menu" onClick={() => set(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Footer() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    update();
    window.addEventListener('scroll', update, {passive: true});
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <>
      <footer className={styles.footer}>
        <div className={`wrap foot ${styles.content}`}>
          <div className={styles.main}>
            <div className={styles.identity}>
              <Logo />
              <p>{copy.city}</p>
              {copy.domains.map(domain => <span key={domain}>{domain}</span>)}
              <a className="btn hot" data-cta="calculate" href={publicPath('/calculator')}>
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
              <a href={copy.emailHref}>{copy.email}</a>
              <p>{copy.hours} {copy.cityTime}</p>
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
      {visible && <button className={styles.top} aria-label={copy.top} title={copy.top} onClick={() => {
        window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
        document.querySelector<HTMLElement>('.mast .logo')?.focus({preventScroll:true});
      }}><ArrowUp aria-hidden /></button>}
    </>
  );
}
