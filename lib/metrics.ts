import { site } from '@/config/site';
import { analytics } from '@/config/analytics';
import { eventIds } from '@/config/events';
import { publicPath } from '@/lib/paths';

export type GoalId = (typeof eventIds)[number];
export type AnalyticsState = 'disabled' | 'undecided' | 'allowed' | 'denied' | 'blocked';
type Choice = { allowed: boolean; at: number; counter: number; version: string };
type Listener = (state: AnalyticsState) => void;
type Tag = ((counter: number, method: string, ...args: unknown[]) => void) & {
  a?: unknown[][];
  l?: number;
};
type Host = Window & { ym?: Tag };

const routes = {
  '/blog/packing': 'blog_packing',
  '/blog/wb': 'blog_wb',
  '/blog/ozon': 'blog_ozon',
  '/blog/alga': 'blog_alga',
  '/': 'home',
  '/calculator': 'calculator',
  '/services': 'services',
  '/fbo': 'fbo',
  '/fbs': 'fbs',
  '/services/fbo': 'fbo',
  '/services/fbs': 'fbs',
  '/contacts': 'contacts',
  '/warehouse-costs': 'warehouse',
  '/storage': 'storage',
  '/prices': 'prices',
  '/packing': 'packing',
  '/blog': 'blog',
  '/documents': 'documents',
  '/cases': 'cases',
  '/about': 'about',
  '/faq': 'faq',
  '/privacy': 'privacy',
  '/cookies': 'cookies',
  '/consent': 'consent',
} as const;
const dictionary = {
  page_id: Object.values(routes),
  section_id: site.order.map((id) => id.toLowerCase()),
  service: ['fbo', 'fbs', 'storage', 'packing', 'delivery', 'fulfillment', 'labeling', 'returns'],
  scheme: ['fbo', 'fbs'],
  cta_id: [
    'calculator',
    'contacts',
    'services',
    'account',
    'phone',
    'email',
    'messenger',
    'route',
    'estimate',
  ],
  placement: [
    'header',
    'hero',
    'menu',
    'mobile',
    'footer',
    'contacts',
    'calculator',
    'services',
    'warehouse',
    'cases',
    'faq',
  ],
  step_id: ['scheme', 'parameters', 'services', 'result'],
  form_id: [],
  combination_id: [],
  experiment_id: [],
  variant_id: [],
  error_code: [],
} as const;
export type GoalParams = Partial<{ [K in keyof typeof dictionary]: (typeof dictionary)[K][number] }>;
const validGoals = new Set<string>(eventIds);
const key = analytics.storageKey;
const lifetime = analytics.days * 86400000;
const listeners = new Set<Listener>();
const configured = analytics.enabled && Number.isSafeInteger(analytics.id) && analytics.id > 0;
let state: AnalyticsState = 'disabled';
let expires = 0;
let timer: number | undefined;
let started = false;
let loaded = false;
let script: HTMLScriptElement | undefined;
let bootstrap: Tag | undefined;
let generation = 0;
let current: keyof typeof routes | null = null;
let previous: keyof typeof routes | null = null;
let failedStorage = false;
let policy: HTMLMetaElement | undefined;
let bound = false;

function route(path: string): keyof typeof routes | null {
  const clean = path.split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  return Object.prototype.hasOwnProperty.call(routes, clean) ? (clean as keyof typeof routes) : null;
}

function read(): Choice | null {
  if (failedStorage) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    let item: Partial<Choice> | null;
    try {
      item = JSON.parse(raw) as Partial<Choice> | null;
    } catch {
      item = null;
    }
    const now = Date.now();
    if (
      item &&
      item.counter === analytics.id &&
      item.version === analytics.version &&
      typeof item.allowed === 'boolean' &&
      typeof item.at === 'number' &&
      Number.isSafeInteger(item.at) &&
      item.at <= now &&
      now - item.at < lifetime
    )
      return item as Choice;
    window.localStorage.removeItem(key);
  } catch {
    failedStorage = true;
  }
  return null;
}

function clearIdentifiers() {
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      const storage = window[name];
      for (let index = storage.length - 1; index >= 0; index--) {
        const item = storage.key(index);
        if (item && /^_?ym(?:_|:)/i.test(item)) storage.removeItem(item);
      }
    } catch {
      /* Browser settings can prevent access to individual stores. */
    }
  }
  try {
    const host = location.hostname.split('.');
    const domains = [''];
    for (let i = 0; i < host.length - 1; i++) domains.push(`; Domain=${host.slice(i).join('.')}`);
    const paths = new Set(['/']);
    let path = '';
    for (const part of location.pathname.split('/').filter(Boolean)) {
      if (!/^[\w.-]+$/.test(part)) break;
      path += `/${part}`;
      paths.add(path);
      paths.add(`${path}/`);
    }
    for (const entry of document.cookie.split(';')) {
      const name = entry.trim().split('=', 1)[0];
      if (!/^_ym_[a-z\d_-]+$/i.test(name)) continue;
      for (const domain of domains)
        for (const value of paths) {
          document.cookie = `${name}=; Max-Age=0; Path=${value}${domain}`;
        }
    }
  } catch {
    /* Third-party and HttpOnly cookies are not accessible to this page. */
  }
}

let endSections: (() => void) | undefined;
function watchSections() {
  endSections?.();
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]')).filter(
    (node) => dictionary.section_id.includes(node.id),
  );
  if (!sections.length) return;
  const pending = new Map<HTMLElement, number>();
  const seen = new Set<HTMLElement>();
  let frame = 0;
  function visible(node: HTMLElement) {
    if (document.hidden || !node.isConnected) return false;
    const r = node.getBoundingClientRect();
    return (
      r.width > 0 &&
      r.height > 0 &&
      Math.min(r.bottom, innerHeight) - Math.max(0, r.top) >= Math.min(innerHeight, r.height) / 2
    );
  }
  function inspect() {
    frame = 0;
    for (const node of sections) {
      if (seen.has(node)) continue;
      if (!visible(node)) {
        window.clearTimeout(pending.get(node));
        pending.delete(node);
      } else if (!pending.has(node)) {
        pending.set(
          node,
          window.setTimeout(() => {
            pending.delete(node);
            if (!visible(node)) return;
            seen.add(node);
            trackGoal('section_view', { section_id: node.id });
          }, 1000),
        );
      }
    }
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(inspect);
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', inspect);
  schedule();
  endSections = () => {
    window.cancelAnimationFrame(frame);
    pending.forEach((timer) => window.clearTimeout(timer));
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    document.removeEventListener('visibilitychange', inspect);
  };
}

function stop(clear: boolean) {
  endSections?.();
  endSections = undefined;
  generation++;
  const host = window as Host;
  const active = started;
  started = false;
  previous = null;
  if (script) {
    script.onload = null;
    script.onerror = null;
    script.remove();
    script = undefined;
  }
  if (active) {
    try {
      host.ym?.(analytics.id, 'destruct');
    } catch {
      /* Do not interrupt withdrawal. */
    }
  }
  if (!loaded && bootstrap) {
    if (bootstrap.a) bootstrap.a.length = 0;
    if (host.ym === bootstrap) delete host.ym;
    bootstrap = undefined;
  }
  if (clear) clearIdentifiers();
  policy?.remove();
  policy = undefined;
}

function permitted() {
  if (!configured || !bound || state !== 'allowed' || !current) return false;
  const choice = read();
  if (!choice?.allowed || expires !== choice.at + lifetime) {
    sync();
    return false;
  }
  return true;
}

function hit() {
  if (!started || !current || current === previous || !permitted()) return;
  const tag = (window as Host).ym;
  if (!tag) return;
  const page = current;
  try {
    tag(analytics.id, 'hit', publicPath(page), {
      referer: '',
      title: '',
      params: { page_id: routes[page] },
    });
    previous = page;
    watchSections();
  } catch {
    /* A blocked tag must never break navigation. */
  }
}

function initialize() {
  const ym = (window as Host).ym;
  if (started || !ym || !permitted()) return;
  try {
    ym(analytics.id, 'init', {
      defer: true,
      ssr: true,
      sendTitle: false,
      webvisor: analytics.webvisor,
      clickmap: false,
      trackLinks: false,
      accurateTrackBounce: false,
      trackHash: false,
      url: publicPath(current || '/'),
      referrer: '',
    });
    started = true;
    hit();
  } catch {
    stop(false);
  }
}

function start() {
  if (started || script || !permitted()) return;
  const host = window as Host;
  const token = ++generation;
  policy = document.createElement('meta');
  policy.name = 'referrer';
  policy.content = 'no-referrer';
  document.head.appendChild(policy);
  if (loaded && host.ym) {
    initialize();
    return;
  }
  loaded = false;
  if (!host.ym) {
    const queue: Tag = (...args) => {
      queue.a?.push(args);
    };
    queue.a = [];
    queue.l = Date.now();
    bootstrap = queue;
    host.ym = queue;
  }
  const tag = document.createElement('script');
  script = tag;
  tag.referrerPolicy = 'no-referrer';
  tag.async = true;
  tag.src = `https://mc.yandex.ru/metrika/tag.js?id=${analytics.id}`;
  tag.onerror = () => {
    if (token === generation) stop(false);
  };
  tag.onload = () => {
    if (token !== generation || !permitted()) return;
    if (!host.ym) {
      stop(false);
      return;
    }
    // The SDK can handle the queue without replacing the original ym function.
    loaded = true;
    bootstrap = undefined;
    initialize();
  };
  document.head.appendChild(tag);
}

export function recordPage(path: string) {
  if (!configured || typeof window === 'undefined') return;
  current = route(path);
  if (!current) {
    if (script || started) stop(false);
    previous = null;
    return;
  }
  if (state !== 'allowed') return;
  if (started) hit();
  else start();
}

export function trackGoal(id: GoalId, params: GoalParams = {}) {
  if (
    !configured ||
    typeof window === 'undefined' ||
    !started ||
    !current ||
    !validGoals.has(id) ||
    !permitted()
  )
    return;
  const clean: Record<string, string> = { page_id: routes[current] };
  for (const field of Object.keys(dictionary) as (keyof GoalParams)[]) {
    if (field === 'page_id') continue;
    const value = params[field];
    const allowed: readonly string[] = dictionary[field];
    if (typeof value === 'string' && allowed.includes(value)) clean[field] = value;
  }
  try {
    (window as Host).ym?.(analytics.id, 'reachGoal', id, clean);
  } catch {
    /* Optional analytics. */
  }
}

const delegated = new Set<GoalId>([
  'faq_open',
  'cta_click',
  'service_select',
  'estimate_download',
  'phone_click',
  'email_click',
  'messenger_click',
  'route_click',
  'case_view',
]);
function click(event: MouseEvent) {
  if (!started || !event.isTrusted || event.defaultPrevented || !(event.target instanceof Element))
    return;
  if (event.target.closest('[data-analytics-ignore]')) return;
  const control = event.target.closest<HTMLElement>('a[href], button, [role="button"]');
  if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
  let goal = control.dataset.goal || control.dataset.event;
  if (control instanceof HTMLAnchorElement) {
    if (control.protocol === 'tel:') goal = 'phone_click';
    else if (control.protocol === 'mailto:') goal = 'email_click';
    else if (['t.me', 'wa.me', 'api.whatsapp.com', 'max.ru'].includes(control.hostname))
      goal = 'messenger_click';
    else if (
      ['go.2gis.com', '2gis.ru', 'yandex.ru', 'yandex.com', 'maps.app.goo.gl'].includes(
        control.hostname,
      ) &&
      (control.hostname === 'go.2gis.com' ||
        control.hostname === '2gis.ru' ||
        control.hostname === 'maps.app.goo.gl' ||
        control.pathname.startsWith('/maps'))
    )
      goal = 'route_click';
  }
  if (
    !goal ||
    !delegated.has(goal as GoalId) ||
    (goal === 'case_view' && control.getAttribute('aria-expanded') === 'true')
  )
    return;
  const { ctaId, placement, service, scheme, sectionId } = control.dataset;
  trackGoal(
    goal as GoalId,
    {
      cta_id: ctaId,
      placement,
      service,
      scheme,
      section_id: sectionId || control.closest('section')?.id,
    } as GoalParams,
  );
}

function toggle(event: Event) {
  const detail = event.target;
  if (
    started &&
    detail instanceof HTMLDetailsElement &&
    detail.open &&
    detail.matches('[data-goal="faq_open"], [data-event="faq_open"], [data-faq]') &&
    !detail.closest('[data-analytics-ignore]')
  ) {
    trackGoal('faq_open');
  }
}

function sync() {
  if (!configured || !bound) return;
  window.clearTimeout(timer);
  const choice = read();
  const before = state;
  state = failedStorage ? 'blocked' : !choice ? 'undecided' : choice.allowed ? 'allowed' : 'denied';
  expires = choice ? choice.at + lifetime : 0;
  if (choice) timer = window.setTimeout(sync, Math.max(1, Math.min(expires - Date.now(), 2147483647)));
  if (state !== 'allowed') {
    if (started || script || before === 'allowed' || (state === 'denied' && before !== 'denied'))
      stop(true);
  } else if (current) start();
  for (const listener of listeners) listener(state);
}

export function saveChoice(allowed: boolean): AnalyticsState {
  if (!configured || typeof window === 'undefined' || !bound) return 'disabled';
  if (failedStorage) return 'blocked';
  const choice: Choice = { allowed, at: Date.now(), counter: analytics.id, version: analytics.version };
  try {
    const raw = JSON.stringify(choice);
    window.localStorage.setItem(key, raw);
    if (window.localStorage.getItem(key) !== raw) throw new Error();
  } catch {
    failedStorage = true;
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* Remain blocked in this document. */
    }
  }
  sync();
  return state;
}

export function clearPastChoice() {
  if (configured || typeof window === 'undefined') return false;
  clearIdentifiers();
  try {
    window.localStorage.removeItem(key);
    return window.localStorage.getItem(key) === null;
  } catch {
    return false;
  }
}

function storage(event: StorageEvent) {
  if (event.key === key || event.key === null) sync();
}

export function bindMetrics(listener: Listener): () => void {
  if (!configured || typeof window === 'undefined') {
    listener('disabled');
    return () => {};
  }
  listeners.add(listener);
  if (!bound) {
    bound = true;
    window.addEventListener('storage', storage);
    window.addEventListener('pageshow', sync);
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('click', click);
    document.addEventListener('toggle', toggle, true);
  }
  sync();
  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    bound = false;
    window.clearTimeout(timer);
    window.removeEventListener('storage', storage);
    window.removeEventListener('pageshow', sync);
    document.removeEventListener('visibilitychange', sync);
    document.removeEventListener('click', click);
    document.removeEventListener('toggle', toggle, true);
    stop(false);
    current = null;
    state = 'disabled';
  };
}
