import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type * as AnalyticsConfig from '@/config/analytics';
import type * as Metrics from '@/lib/metrics';

vi.mock('@/config/analytics', async (importOriginal) => {
  const { analytics } = await importOriginal<typeof AnalyticsConfig>();
  return { analytics: { ...analytics, enabled: true } };
});

let metrics: typeof Metrics;
let unbind: () => void;
const counter = 115217323;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const vendorScript = () => document.querySelector<HTMLScriptElement>('script[src*="mc.yandex.ru"]');

beforeEach(async () => {
  // Reload the module so each test starts with fresh consent and SDK state.
  vi.resetModules();
  metrics = await import('@/lib/metrics');
  unbind = metrics.bindMetrics(vi.fn());
  metrics.recordPage('/');
});

afterEach(() => {
  unbind();
  localStorage.clear();
  Reflect.deleteProperty(window, 'ym');
});

it('sends one hit after consent with the same ym function and stops on withdrawal', () => {
  expect(vendorScript()).toBeNull();
  expect(metrics.saveChoice(false)).toBe('denied');
  expect(vendorScript()).toBeNull();
  expect(metrics.saveChoice(true)).toBe('allowed');
  const script = vendorScript()!;
  const host = window as Window & { ym?: { a: unknown[][] } };
  const ym = host.ym!;
  const dispatch = vi.spyOn(ym.a, 'push');
  expect(dispatch).not.toHaveBeenCalled();

  script.dispatchEvent(new Event('load'));
  expect(host.ym).toBe(ym);
  expect(dispatch.mock.calls.map(([args]) => args.slice(0, 2))).toEqual([
    [counter, 'init'],
    [counter, 'hit'],
  ]);
  expect(dispatch.mock.calls[0][0][2]).toMatchObject({ defer: true, webvisor: false });
  expect(dispatch.mock.calls[1][0].slice(2)).toEqual([
    `${basePath}/`,
    { referer: '', title: '', params: { page_id: 'home' } },
  ]);
  metrics.recordPage('/?contact=private#pricing');
  expect(dispatch).toHaveBeenCalledTimes(2);

  expect(metrics.saveChoice(false)).toBe('denied');
  expect(vendorScript()).toBeNull();
  expect(dispatch).toHaveBeenLastCalledWith([counter, 'destruct']);
  metrics.recordPage('/calculator/');
  expect(dispatch).toHaveBeenCalledTimes(3);

  expect(metrics.saveChoice(true)).toBe('allowed');
  expect(vendorScript()).toBeNull();
  expect(dispatch.mock.calls.map(([args]) => args[1])).toEqual([
    'init',
    'hit',
    'destruct',
    'init',
    'hit',
  ]);
  expect(dispatch.mock.calls[4][0][2]).toBe(`${basePath}/calculator`);
});

it('does not initialize if consent is revoked before the script finishes', () => {
  metrics.saveChoice(true);
  const script = vendorScript()!;
  const loading = script.onload!;
  metrics.saveChoice(false);
  loading.call(script, new Event('load'));
  expect(vendorScript()).toBeNull();
  expect(window).not.toHaveProperty('ym');
});
