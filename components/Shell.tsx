'use client';
import { IconButton, LinkButton } from '@/components/ui/Action';
import { Container, Heading } from '@/components/ui/Primitives';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  Calculator,
  Menu,
  MessageCircle,
  UserRound,
  X,
} from 'lucide-react';
import { site } from '@/config/site';
import { navigation as copy } from '@/config/navigation';
import { publicPath } from '@/lib/paths';
import { legalLinks } from '@/lib/siteInfo';
import h from './Header.module.css';
import styles from './Footer.module.css';
import { Lights } from './Season';
import AnalyticsChoice from './AnalyticsChoice';

function Logo() {
  return (
    <a className={h.logo} data-home-link="" aria-label={site.brand} href={publicPath('/')}>
      <svg width="128" height="44" viewBox="0 0 128 44" aria-hidden>
        <path
          fill="none"
          stroke="var(--orange)"
          strokeWidth="2.6"
          strokeLinejoin="round"
          d="M20 2 37.32 12V32L20 42 2.68 32V12ZM2.68 12 20 22 37.32 12M20 22V42M11.34 7 28.66 17"
        />
        <g fill="currentColor" letterSpacing="normal">
          <text
            x="48"
            y="22"
            dominantBaseline="central"
            fontSize="35"
            fontWeight="700"
            textLength="80"
            lengthAdjust="spacingAndGlyphs"
          >
            {site.brand}
          </text>
        </g>
      </svg>
    </a>
  );
}

const messengers = [
  {
    label: 'Telegram',
    href: site.telegram,
    path: 'M21.8 3.1 18.6 20c-.2 1.2-1 1.4-2 .8l-5.1-3.9-2.6 2.5c-.3.3-.5.5-1 .5l.4-5.2 9.5-8.6c.4-.4-.1-.6-.6-.3L5.5 13.2.7 11.7c-1-.3-1-1 .2-1.5L20.2 2c1-.4 1.8.1 1.6 1.1Z',
  },
  {
    label: 'WhatsApp',
    href: site.whatsapp,
    path: 'M12 1a11 11 0 0 0-9.6 16.4L1 23l5.7-1.5A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-4.9 16.6l-3.3.9.9-3.3A9 9 0 0 1 12 3ZM8 6.8c-.6 0-1.7 1.2-1.7 2.7 0 2.6 4.1 7.6 8.3 8 1.6.1 3.2-1 3.2-2.7 0-.4-2.8-1.8-3.1-1.7-.4.1-1.1 1.5-1.5 1.5-.8-.1-3.6-2.3-3.7-3.2 0-.3 1.1-1.2 1-1.7l-1.1-2.6c-.2-.4-.8-.3-1.4-.3Z',
  },
  {
    label: 'MAX',
    href: site.max,
    path: 'M12 1a11 11 0 1 1-5.3 20.6C4.5 23 1.5 23.2 1.5 21c0-1.6.6-3.6.1-5.5A11 11 0 0 1 12 1Zm0 5a6 6 0 0 0-6 6c0 2 .7 3.9 1.8 5.5l.8-1a6 6 0 1 0 3.4-10.5Z',
  },
] as const;

export function Header() {
  const [open, setOpen] = useState(false);
  const shell = useRef<HTMLElement>(null);
  const menu = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = shell.current;
    if (!header) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 52rem)');
    const position = () =>
      Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
    let height = header.offsetHeight;
    let previous = position();
    let peak = previous;
    let progress = 0;

    const show = (animate = false) => {
      progress = 0;
      peak = previous = position();
      header.style.transition =
        animate && !motion.matches ? 'transform var(--motion-fast) var(--ease)' : 'none';
      delete header.dataset.hidden;
      header.style.transform = 'translateY(0)';
    };
    const onScroll = () => {
      const y = position();
      const threshold = window.innerHeight;
      const delta = y - Math.max(previous, threshold);
      previous = y;
      if (open || motion.matches || header.querySelector(':focus-visible') || y <= threshold) {
        show();
        return;
      }
      peak = Math.max(peak, y);
      if (delta < 0 && peak - y >= height * 0.8) {
        show(true);
      } else if (delta > 0) {
        progress = Math.min(1, progress + delta / (height * 1.8));
        header.dataset.hidden = String(progress === 1);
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

  const messengerLinks = (
    <div className={h.messengers}>
      {messengers.map(({ label, href, path }) => (
        <LinkButton
          key={label}
          variant="plain"
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          title={label}
          onClick={() => setOpen(false)}
        >
          <svg width="var(--icon-md)" height="var(--icon-md)" viewBox="0 0 24 24" aria-hidden>
            <path d={path} fill="currentColor" fillRule="evenodd" stroke="none" />
          </svg>
          <span>{label}</span>
        </LinkButton>
      ))}
    </div>
  );
  const actions = (
    <>
      <LinkButton
        variant="primary"
        onClick={() => setOpen(false)}
        data-goal="cta_click"
        data-cta-id="calculator"
        href="/calculator"
        aria-label={copy.calc}
      >
        <Calculator size="var(--icon-md)" aria-hidden />
        <span>{copy.calc}</span>
      </LinkButton>
      <LinkButton
        variant="outline"
        onClick={() => setOpen(false)}
        href={site.account}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={copy.lk}
      >
        <UserRound size="var(--icon-md)" aria-hidden />
        <span>{copy.lk}</span>
      </LinkButton>
    </>
  );
  return (
    <header
      ref={shell}
      className={h.shell}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className={`${h.mast} wrap`}>
        <div className={h.brand}>
          <Logo />
          <Lights />
        </div>
        <nav ref={menu} id="site-menu" className={open ? h.open : ''} aria-label={copy.main}>
          {copy.nav.map(([label, path]) => (
            <a key={path} href={publicPath(path)} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
          {messengerLinks}
          {actions}
        </nav>
        <div className={h.tools}>
          {messengerLinks}
          <a className={h.phone} href={site.phoneHref} onClick={() => setOpen(false)}>
            <span>{site.phone}</span>
            <small>{site.hours}</small>
          </a>
          {actions}
          <IconButton
            ref={toggle}
            aria-controls="site-menu"
            aria-expanded={open}
            aria-label={open ? copy.close : copy.menu}
            className={h.menu}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size="var(--icon-lg)" aria-hidden /> : <Menu size="var(--icon-lg)" aria-hidden />}
          </IconButton>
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
    <>
      <IconButton disabled className={styles.top + ' ' + styles.chat} aria-label={copy.chat}>
        <MessageCircle size="var(--icon-md)" aria-hidden />
      </IconButton>
      <span className={styles.chatHint} aria-hidden="true">
        {copy.chat}
      </span>
      <IconButton
        className={styles.top}

        aria-label={copy.top}
        title={copy.top}
        onClick={() => {
          document
            .querySelector<HTMLAnchorElement>('header [data-home-link]')
            ?.focus({ preventScroll: true });
          window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'instant'
              : 'smooth',
          });
        }}
      >
        <ArrowUp size="var(--icon-md)" aria-hidden />
      </IconButton>
    </>
  );
}

export function Footer() {
  return (
    <>
      <footer className={styles.footer}>
        <Container className={styles.content}>
          <div className={styles.main}>
            <div className={styles.identity}>
              <Logo />
              <p>{copy.city}</p>
              <LinkButton
                variant="primary"
                data-goal="cta_click"
                data-cta-id="calculator"
                href="/calculator"
              >
                <Calculator size="var(--icon-md)" aria-hidden />
                {copy.calc}
              </LinkButton>
            </div>
            <nav aria-label={copy.services}>
              <Heading level={2}>{copy.services}</Heading>
              {copy.serviceLinks.map(([label, path]) => (
                <a key={path} href={publicPath(path)}>
                  {label}
                </a>
              ))}
            </nav>
            <nav aria-label={copy.company}>
              <Heading level={2}>{copy.company}</Heading>
              {copy.companyLinks.map(([label, path]) => (
                <a key={path} href={publicPath(path)}>
                  {label}
                </a>
              ))}
            </nav>
            <div className={styles.contacts}>
              <a href={site.maps} target="_blank" rel="noopener noreferrer">
                Склад: {site.address}
              </a>
              <a className={styles.phone} href={site.phoneHref}>
                {site.phone}
              </a>
              <p>
                {site.hours} {copy.cityTime}, {site.schedule}
              </p>
              {messengers.map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ))}
              <a href={site.avito} target="_blank" rel="noopener noreferrer">
                Авито
              </a>
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <a
                className={styles.account}
                href={site.account}
                target="_blank"
                rel="noopener noreferrer"
              >
                {copy.lk} <ArrowUpRight size="var(--icon-sm)" aria-hidden />
              </a>
            </div>
          </div>
          {site.domains.length > 0 && (
            <div className={styles.domains}>
              <span>{copy.domains}</span>
              <ul>
                {site.domains.map((domain) => (
                  <li key={domain}>{domain}</li>
                ))}
              </ul>
            </div>
          )}
          <nav aria-label={copy.legal} className={styles.legal}>
            {legalLinks.map(({ text, path }) => (
              <a key={path} href={publicPath(path)}>
                {text}
              </a>
            ))}
            <AnalyticsChoice />
          </nav>
        </Container>
      </footer>
      <BackToTop />
    </>
  );
}
