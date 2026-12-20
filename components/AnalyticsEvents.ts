import { track } from '@/config/analytics';

const selector = '[data-section], section[id], [data-form]';
function sectionId(el: Element) {
  const block = el.closest<HTMLElement>('[data-section],section[id]');
  return block?.dataset.section || block?.id;
}

/** Этот обработчик существует только после разрешения и загрузки счётчика. */
export function observePage() {
  const controller = new AbortController();
  const options = { capture: true, passive: true, signal: controller.signal };
  const seen = new Set<string>();
  const timers = new Map<Element, number>();
  const scan = () => {
    const visible = new Set<Element>();
    if (!document.hidden)
      document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        const { top, bottom, left, right, height, width } = el.getBoundingClientRect();
        if (
          !width ||
          !height ||
          left >= innerWidth ||
          right <= 0 ||
          Math.min(innerHeight, bottom) - Math.max(0, top) <= 0 ||
          getComputedStyle(el).visibility === 'hidden'
        )
          return;
        const form_id = el.dataset.form;
        if (form_id && !seen.has('form:' + form_id)) {
          track('form_view', { form_id });
          seen.add('form:' + form_id);
        }
        const section_id = el.dataset.section || el.id;
        if (
          !section_id ||
          seen.has(section_id) ||
          Math.min(innerHeight, bottom) - Math.max(0, top) < Math.min(height, innerHeight) / 2
        )
          return;
        visible.add(el);
        if (!timers.has(el))
          timers.set(
            el,
            window.setTimeout(() => {
              scan();
              if (timers.has(el) && !seen.has(section_id)) {
                track('section_view', { section_id });
                seen.add(section_id);
              }
              timers.delete(el);
            }, 1000),
          );
      });
    timers.forEach((timer, el) => {
      if (!visible.has(el)) {
        clearTimeout(timer);
        timers.delete(el);
      }
    });
  };
  let frame = 0;
  function schedule() {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        scan();
      });
  }
  const mutations = new MutationObserver(schedule);
  mutations.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['open', 'hidden', 'class', 'style'],
  });
  window.addEventListener('scroll', schedule, options);
  window.addEventListener('resize', schedule, options);
  document.addEventListener('visibilitychange', scan, options);
  scan();
  function start(e: Event) {
    const form_id = e.target instanceof Element && e.target.closest<HTMLElement>('[data-form]')?.dataset.form;
    if (form_id && !seen.has('start:' + form_id)) {
      scan();
      track('form_start', { form_id });
      seen.add('start:' + form_id);
    }
  }
  document.addEventListener('input', start, options);
  document.addEventListener('focusin', start, options);
  document.addEventListener(
    'click',
    (e) => {
      const t =
        e.target instanceof Element && e.target.closest<HTMLElement>('a,button,[data-service],[data-cta]');
      if (!t) return;
      const placement = t.closest('header')
        ? 'header'
        : t.closest('footer')
          ? 'footer'
          : t.closest('dialog')
            ? 'dialog'
            : 'main';
      const base = { placement, section_id: sectionId(t) };
      if (t.dataset.cta) track('cta_click', { ...base, cta_id: t.dataset.cta });
      if (t.dataset.service) track('service_select', { ...base, service: t.dataset.service });
      const href = t.getAttribute('href') || '';
      if (href.startsWith('tel:')) track('phone_click', base);
      if (href.startsWith('mailto:')) track('email_click', base);
      if (/^https:\/\/(t\.me|wa\.me|max\.ru|api\.whatsapp\.com)\//i.test(href))
        track('messenger_click', base);
      if (/^https:\/\/(go\.2gis\.com|2gis\.ru|yandex\.ru\/maps)\//i.test(href)) track('route_click', base);
    },
    options,
  );
  document.addEventListener(
    'toggle',
    (e) => {
      if (e.target instanceof HTMLDetailsElement && e.target.open && e.target.closest('#s30,[data-faq],#faq'))
        track('faq_open', { section_id: sectionId(e.target) });
    },
    options,
  );
  for (const name of ['playing', 'ended'])
    document.addEventListener(
      name,
      (e) => {
        if (!(e.target instanceof HTMLVideoElement) || !e.target.matches('[data-warehouse]')) return;
        if (name === 'playing' && !seen.has('playing')) {
          seen.add('playing');
          track('warehouse_video_start', { section_id: sectionId(e.target) });
        } else if (name === 'ended' && seen.delete('playing'))
          track('warehouse_video_complete', { section_id: sectionId(e.target) });
      },
      options,
    );
  return () => {
    mutations.disconnect();
    controller.abort();
    cancelAnimationFrame(frame);
    timers.forEach(clearTimeout);
    timers.clear();
  };
}
