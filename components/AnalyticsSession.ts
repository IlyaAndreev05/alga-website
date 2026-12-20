import { bindGoals, consent, pageId, tags } from '@/config/analytics';
import { metrikaId as id, operator } from '@/lib/siteInfo';
import { publicPath } from '@/lib/paths';
import { observePage } from './AnalyticsEvents';

export function configured() {
  return (
    operator.confirmed &&
    location.protocol === 'https:' &&
    location.host === consent.host &&
    Number.isSafeInteger(id) &&
    id > 0
  );
}
function version() {
  return [consent.key, id, configured(), consent.webvisor, consent.host].join('/');
}
export type Decision = { allowed: boolean; at: number; version: string };
const duration = consent.days * 86400000;
export function read(): Decision | null {
  try {
    const d = JSON.parse(localStorage.getItem(consent.key) || 'null');
    if (
      d?.version === version() &&
      typeof d.allowed === 'boolean' &&
      Number.isFinite(d.at) &&
      d.at <= Date.now() &&
      Date.now() - d.at < duration
    )
      return d;
    if (d) localStorage.removeItem(consent.key);
  } catch {
    /* Запрет доступа означает отсутствие разрешения. */
  }
  return null;
}
export function save(allowed: boolean) {
  const d = { allowed, at: Date.now(), version: version() };
  try {
    localStorage.setItem(consent.key, JSON.stringify(d));
    if (read()?.allowed === allowed) return d;
  } catch {
    /* Не учитываем недоказуемый выбор. */
  }
  try {
    localStorage.removeItem(consent.key);
  } catch {}
  return null;
}
export function clearAnalytics() {
  // Удаляем доступные идентификаторы Метрики, сохраняя выбор и настройки приложения.
  const metric = /^_?ym(?:_|\d)/;
  try {
    for (const store of [localStorage, sessionStorage]) {
      for (const k of Object.keys(store)) if (metric.test(k)) store.removeItem(k);
    }
  } catch {}
  try {
    const host = location.hostname.split('.');
    for (const item of document.cookie.split(';')) {
      const key = item.split('=')[0].trim();
      if (!metric.test(key)) continue;
      const expire = key + '=; Max-Age=0; path=/';
      document.cookie = expire;
      for (let i = 0; i < host.length - 1; i++)
        document.cookie = expire + '; domain=' + host.slice(i).join('.');
    }
  } catch {}
}

type MetricsWindow = Window & { ym?: (id: number, method: string, ...args: unknown[]) => void };
const host = () => window as MetricsWindow;
let script: HTMLScriptElement | undefined;
let active = false;
let stopObservers: (() => void) | undefined;
let current = '';
let lastHit = '';
function allowed() {
  return configured() && read()?.allowed === true;
}

function cleanUrl() {
  const page = pageId(current);
  if (!page) return '';
  const query = tags(location.search);
  const fragment =
    /^#(s(0[1-9]|[12]\d|3[0-2])|contact|wms|contacts|calculator|faq|top|services|warehouse|blog|cases)$/.test(
      location.hash,
    )
      ? location.hash
      : '';
  const path = location.pathname + query;
  if (location.search !== query || location.hash !== fragment) {
    try {
      history.replaceState(history.state, '', path + fragment);
    } catch {
      return '';
    }
  }
  return publicPath(current) + query;
}
export function visit(path: string, restored = false) {
  current = path;
  if (!allowed()) return;
  const url = cleanUrl();
  if (!url) {
    stop();
    return;
  }
  if (!script) {
    const api = host();
    // Стандартный интерфейс тега устанавливается только после согласия.
    if (!api.ym) {
      const stub = Object.assign(
        function () {
          stub.a.push(arguments);
        },
        { a: [] as IArguments[], l: Date.now() },
      );
      api.ym = stub;
    }
    const tag = document.createElement('script');
    script = tag;
    tag.src = 'https://mc.yandex.ru/metrika/tag.js?id=' + id;
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.onload = () => {
      if (tag !== script || active || !allowed() || !host().ym || !cleanUrl()) return;
      try {
        host().ym!(id, 'init', {
          defer: true,
          ssr: true,
          webvisor: consent.webvisor,
          clickmap: true,
          trackLinks: false,
          trackHash: false,
          accurateTrackBounce: true,
          sendTitle: false,
        });
        active = true;
        visit(current);
      } catch {
        stop();
      }
    };
    document.head.appendChild(tag);
  }
  if (!active || (lastHit === path && !restored)) return;
  stopObservers?.();
  lastHit = path;
  const page_id = pageId(path);
  try {
    host().ym?.(id, 'hit', url, { referer: '', title: 'АЛГА', params: { page_id } });
    bindGoals((goal, params) => {
      if (active && allowed()) host().ym?.(id, 'reachGoal', goal, { ...params, page_id });
    });
    stopObservers = observePage();
  } catch {
    stop();
  }
}
export function stop() {
  bindGoals();
  stopObservers?.();
  stopObservers = undefined;
  if (script) {
    script.onload = null;
    script.remove();
    script = undefined;
  }
  const restart = active;
  active = false;
  lastHit = '';
  if (restart) {
    try {
      host().ym?.(id, 'destruct');
    } catch {}
  }
  return restart;
}
