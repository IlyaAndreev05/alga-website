'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { publicPath } from '@/lib/paths';
import { metrikaId } from '@/lib/siteInfo';
import s from './AnalyticsChoice.module.css';

const id = metrikaId;
const configured = Number.isSafeInteger(id) && id > 0;
const key = 'alga:metrics-v1';
const duration = 180 * 86400000;
const copy = {
  settings: 'Настройки cookie',
  title: 'Аналитика сайта',
  disabled: 'Яндекс Метрика сейчас отключена. Настройка гирлянды хранится только до закрытия вкладки.',
  explain: 'Разрешите использовать Яндекс Метрику, чтобы мы видели, какие страницы полезны. Сервис обрабатывает онлайн-идентификаторы, IP-адрес, сведения об устройстве и просмотрах. Вебвизор записывает действия на странице, включая клики, прокрутку и переходы по ссылкам. Выбор сохраняется до 180 дней. Отказ не ограничит работу сайта.',
  consent: 'Условия согласия',
  cookies: 'Подробнее о cookie',
  allow: 'Разрешить аналитику',
  refuse: 'Отказаться',
  withdraw: 'Отозвать согласие',
  close: 'Закрыть',
  blocked: 'Не удалось сохранить выбор. Аналитика отключена.',
};

type Choice = { allowed: boolean; at: number; counter: number };
function read(): Choice | null {
  try {
    const choice = JSON.parse(localStorage.getItem(key) || 'null');
    if (choice?.counter === id && typeof choice.allowed === 'boolean' &&
        Number.isFinite(choice.at) && choice.at <= Date.now() && Date.now() - choice.at < duration)
      return choice;
    localStorage.removeItem(key);
  } catch { /* Storage may be disabled. */ }
  return null;
}

type MetricsWindow = Window & { ym?: (id: number, method: string, ...args: unknown[]) => void };
function stop() {
  (window as MetricsWindow).ym?.(id, 'destruct');
  window.location.reload();
}

export default function AnalyticsChoice() {
  const panel = useRef<HTMLDialogElement>(null);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [blocked, setBlocked] = useState(false);
  const path = usePathname();
  const currentPath = useRef(path);
  const started = useRef(false);

  useEffect(() => {
    if (!configured) return;
    function sync() {
      const current = read();
      if (started.current && !current?.allowed) return stop();
      setChoice(current);
      const legalPage = /^\/(cookies|consent|privacy)\/?$/.test(currentPath.current);
      if (!current && !legalPage && !panel.current?.open) panel.current?.showModal();
      if (current && panel.current?.open) panel.current.close();
    }
    function changed(event: StorageEvent) {
      if (event.key === key || event.key === null) sync();
    }
    sync();
    window.addEventListener('storage', changed);
    window.addEventListener('pageshow', sync);
    return () => {
      window.removeEventListener('storage', changed);
      window.removeEventListener('pageshow', sync);
    };
  }, []);

  useEffect(() => {
    currentPath.current = path;
    if (started.current && read()?.allowed)
      (window as MetricsWindow).ym?.(id, 'hit', publicPath(path), { referer: '' });
  }, [path]);

  useEffect(() => {
    if (!configured || !choice) return;
    const expiry = window.setInterval(() => {
      if (!read()) {
        if (started.current) stop();
        else setChoice(null);
      }
    }, 60000);
    if (!choice.allowed || started.current) return () => clearInterval(expiry);
    const host = window as MetricsWindow;
    // The Yandex tag consumes the command queue created by its bootstrap.
    if (!host.ym) {
      const queue = Object.assign(function () {
        queue.a.push(arguments);
      }, { a: [] as IArguments[], l: Date.now() });
      host.ym = queue;
    }
    const script = document.createElement('script');
    script.src = `https://mc.yandex.ru/metrika/tag.js?id=${id}`;
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.onload = () => {
      const ym = (window as MetricsWindow).ym;
      if (!ym || !read()?.allowed || started.current) return;
      started.current = true;
      ym(id, 'init', { defer: true, ssr: true, webvisor: true, clickmap: true, ecommerce: "dataLayer",
        trackLinks: true, accurateTrackBounce: true, sendTitle: false });
      ym(id, 'hit', publicPath(currentPath.current), { referer: '' });
    };
    document.head.appendChild(script);
    return () => {
      clearInterval(expiry);
      script.onload = null;
      script.remove();
    };
  }, [choice]);

  function choose(allowed: boolean) {
    const next = { allowed, at: Date.now(), counter: id };
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      if (!allowed) {
        try { localStorage.removeItem(key); } catch { /* Storage is inaccessible. */ }
      }
      if (!allowed && started.current) {
        (window as MetricsWindow).ym?.(id, 'destruct');
        started.current = false;
      }
      setBlocked(true);
      setChoice(null);
      return;
    }
    panel.current?.close();
    if (!allowed && started.current) return stop();
    setChoice(next);
  }

  return (
    <>
      <button type="button" className={s.settings} aria-haspopup="dialog"
        onClick={() => panel.current?.showModal()}>{copy.settings}</button>
      <dialog ref={panel} aria-labelledby="analytics-title" className={s.panel}>
        <h2 id="analytics-title">{copy.title}</h2>
        <p>{blocked ? copy.blocked : configured ? copy.explain : copy.disabled}</p>
        <div className={s.links}>
          <a href={publicPath('/cookies')}>{copy.cookies}</a>
          <a href={publicPath('/consent')}>{copy.consent}</a>
        </div>
        {configured && !blocked ? (
          <div className={s.actions}>
            <button type="button" className="btn" onClick={() => choose(false)}>
              {choice?.allowed ? copy.withdraw : copy.refuse}
            </button>
            <button type="button" className="btn" onClick={() => choose(true)}>{copy.allow}</button>
          </div>
        ) : <button className="btn" type="button" onClick={() => panel.current?.close()}>{copy.close}</button>}
      </dialog>
    </>
  );
}
