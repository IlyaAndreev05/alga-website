'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, Calculator, Menu, UserRound, X } from 'lucide-react';
import { site } from '@/config/site';
import { navigation as copy } from '@/config/navigation';
import { publicPath } from '@/lib/paths';
import { legalLinks } from '@/lib/siteInfo';
import styles from './Footer.module.css';
import { Lights } from './Season';
import AnalyticsChoice from './AnalyticsChoice';

function Logo() {
  return (
    <a className="logo" aria-label={`${site.brand} ${site.descriptor}`} href={publicPath('/')}>
      <svg width="128" height="44" viewBox="0 0 128 44" aria-hidden>
        <path fill="none" stroke="var(--orange)" strokeWidth="2.6" strokeLinejoin="round" d="M20 2 37.32 12V32L20 42 2.68 32V12ZM2.68 12 20 22 37.32 12M20 22V42M11.34 7 28.66 17" />
        <g fill="currentColor" letterSpacing="normal">
          <text x="48" y="28" fontSize="35" fontWeight="700" textLength="80" lengthAdjust="spacingAndGlyphs">
            {site.brand}
          </text>
          <text x="48" y="41" fontSize="11" fontWeight="600" textLength="80" lengthAdjust="spacingAndGlyphs">
            {site.descriptor}
          </text>
        </g>
      </svg>
    </a>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const shell = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = shell.current;
    if (!header) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 1001px)');
    const position = () => Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
    let height = header.offsetHeight;
    let previous = position();
    let peak = previous;
    let progress = 0;

    const show = (animate = false) => {
      progress = 0;
      peak = previous = position();
      header.style.transition = animate && !motion.matches ? 'transform 220ms ease-out' : 'none';
      header.style.transform = 'translateY(0)';
    };
    const onScroll = () => {
      const y = position();
      const delta = y - previous;
      previous = y;
      if (open || motion.matches || header.querySelector(':focus-visible') || y <= 8) {
        show();
        return;
      }
      peak = Math.max(peak, y);
      if (delta < 0 && peak - y >= height * 0.8) {
        show(true);
      } else if (delta > 0) {
        progress = Math.min(1, progress + delta / (height * 1.8));
        header.style.transition = 'none';
        header.style.transform = `translateY(-${progress * (height + 40)}px)`;
      }
    };
    const reset = () => {
      height = header.offsetHeight;
      show();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Tab') show();
      if (event.key === 'Escape' && open) {
        setOpen(false);
        toggle.current?.focus({ preventScroll: true });
      }
    };
    const closeOnDesktop = () => {
      if (desktop.matches) setOpen(false);
    };
    const closeOutside = (event: PointerEvent) => {
      if (open && event.target instanceof Node && !header.contains(event.target)) setOpen(false);
    };
    show();
    if (open) menu.current?.querySelector('a')?.focus({ preventScroll: true });
    header.addEventListener('focusin', reset);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', reset);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', closeOutside);
    motion.addEventListener('change', reset);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      header.removeEventListener('focusin', reset);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', reset);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', closeOutside);
      motion.removeEventListener('change', reset);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [open]);

  const actions = (
    <>
      <a onClick={() => setOpen(false)} className="btn hot" data-goal="cta_click" data-cta-id="calculator" href={publicPath('/calculator')} aria-label={copy.calc}>
        <Calculator size={19} aria-hidden />
        <span>{copy.calc}</span>
      </a>
      <a onClick={() => setOpen(false)} href={site.account} className="btn outline" aria-label={copy.lk}>
        <UserRound size={19} aria-hidden />
        <span>{copy.lk}</span>
      </a>
    </>
  );
  return (
    <header
      ref={shell}
      className="shell"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="mast wrap">
        <div className="mast-brand">
          <Logo />
          <Lights />
        </div>
        <nav ref={menu} id="site-menu" className={open ? 'open' : ''} aria-label={copy.main}>
          {copy.nav.map(([label, path]) => (
            <a key={path} href={publicPath(path)} onClick={() => setOpen(false)}>{label}</a>
          ))}
          {actions}
        </nav>
        <div className="tools">
          <a className="mast-phone" href={site.phoneHref} onClick={() => setOpen(false)}>
            <span>{site.phone}</span>
            <small>{site.hours}</small>
          </a>
          {actions}
          <button ref={toggle} type="button" aria-controls="site-menu" aria-expanded={open} aria-label={open ? copy.close : copy.menu} className="menu" onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden /> : <Menu aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  );
}

function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  if (!visible) return null;
  return (
    <button
      className={styles.top}
      type="button"
      aria-label={copy.top}
      title={copy.top}
      onClick={() => {
        document.querySelector<HTMLAnchorElement>('header.shell .logo')?.focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      }}
    >
      <ArrowUp size={22} aria-hidden />
    </button>
  );
}

export function Footer() {
  return (
    <>
      <footer className={styles.footer}>
        <div className={`wrap foot ${styles.content}`}>
          <div className={styles.main}>
            <div className={styles.identity}>
              <Logo />
              <p>{copy.city}</p>
              <a className="btn hot" data-goal="cta_click" data-cta-id="calculator" href={publicPath('/calculator')}>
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
              <a className={styles.phone} href={site.phoneHref}>{site.phone}</a>
              <p>{site.hours} {copy.cityTime}</p>
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <a className={styles.account} href={site.account}>
                {copy.lk} <ArrowUpRight size={18} aria-hidden />
              </a>
            </div>
          </div>
          {site.domains.length > 0 && (
            <div className={styles.domains}>
              <span>{copy.domains}</span>
              <ul>{site.domains.map((domain) => <li key={domain}>{domain}</li>)}</ul>
            </div>
          )}
          <nav aria-label={copy.legal} className={styles.legal}>
            {legalLinks.map(({ text, path }) => (
              <a key={path} href={publicPath(path)}>{text}</a>
            ))}
            <AnalyticsChoice />
          </nav>
        </div>
      </footer>
      <BackToTop />
    </>
  );
}
