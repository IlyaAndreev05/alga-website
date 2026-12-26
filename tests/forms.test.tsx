import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import LeadForm from '@/components/LeadForm';
import { leadSchema, maskContact, packagingSchema } from '@/lib/forms';

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_LEADS_ENABLED', '1');
  vi.stubEnv('NEXT_PUBLIC_LEADS_CONSENT_VERSION', 'test');
});
afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it('formats Russian phone numbers without changing email addresses or international prefixes', () => {
  expect(maskContact('+79991234567')).toBe('+7 (999) 123-45-67');
  expect(maskContact('89991234567')).toBe('8 (999) 123-45-67');
  expect(maskContact('+81991234567')).toBe('+81991234567');
  expect(maskContact('79991234567@example.org')).toBe('79991234567@example.org');
  expect(leadSchema.safeParse({ contact: 'no@@example.net', consent: true }).success).toBe(false);
  expect(leadSchema.safeParse({ contact: '123456789', consent: true }).success).toBe(false);
});

it('accepts comma decimals, validates dimensions, URLs, batch and consent', () => {
  const values = {
    length: '2,5',
    width: '1',
    height: '10',
    batch: '2',
    fragile: false,
    protection: '',
    link: 'https://example.org',
    contact: 'user@example.org',
    consent: true,
  };
  expect(packagingSchema.parse(values).length).toBe('2.5');
  for (const change of [
    { length: '0' },
    { width: '-2' },
    { height: 'abc' },
    { batch: '1,5' },
    { link: 'ftp://example.org' },
    { consent: false },
  ]) {
    expect(packagingSchema.safeParse({ ...values, ...change }).success).toBe(false);
  }
});

it('connects each error to its field and shows a linked summary', async () => {
  render(<LeadForm />);
  fireEvent.click(screen.getByRole('button'));
  const summary = await screen.findByRole('alert');
  const links = within(summary).getAllByRole('link');
  expect(links).toHaveLength(2);
  for (const link of links) {
    const field = document.getElementById(link.getAttribute('href')!.slice(1))!;
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById(field.getAttribute('aria-describedby')!)?.textContent).toBe(
      link.textContent,
    );
  }
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('textbox')));
});

it('locks pending requests, preserves data on failure, retries with the same key and clears on success', async () => {
  let finish: (value: Response) => void = () => undefined;
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 202 }));
  vi.stubGlobal('fetch', fetchMock);
  render(<LeadForm />);
  const field = screen.getByRole<HTMLInputElement>('textbox');
  const button = screen.getByRole<HTMLButtonElement>('button');
  fireEvent.change(field, { target: { value: '+79991234567' } });
  fireEvent.blur(field);
  expect(field.value).toBe('+7 (999) 123-45-67');
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(button);
  fireEvent.click(button);
  await waitFor(() => expect(button.disabled).toBe(true));
  expect(fetchMock).toHaveBeenCalledTimes(1);
  finish(new Response(null, { status: 502 }));
  expect((await screen.findByRole('status')).textContent).toContain('Не удалось');
  expect(field.value).toBe('+7 (999) 123-45-67');
  fireEvent.click(button);
  await screen.findByText('Заявка принята в обработку.');
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(fetchMock.mock.calls[0][1]?.headers).toEqual(fetchMock.mock.calls[1][1]?.headers);
  expect(field.value).toBe('');
});

it('offers a direct phone link when online applications are disabled', () => {
  vi.stubEnv('NEXT_PUBLIC_LEADS_ENABLED', '0');
  render(<LeadForm />);
  expect(screen.getByRole<HTMLButtonElement>('button').disabled).toBe(true);
  expect(
    within(screen.getByRole('status')).getByRole('link', { name: /\+7/ }).getAttribute('href'),
  ).toMatch(/^tel:/);
});

it.each([undefined, '1'])(
  'offers an explicit mail draft with no delivery claim (flag %s)',
  async (flag) => {
    vi.stubEnv('NEXT_PUBLIC_LEADS_ENABLED', flag);
    if (!flag) vi.stubEnv('NEXT_PUBLIC_LEADS_CONSENT_VERSION', undefined);
    const send = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal('fetch', send);
    render(<LeadForm source="calculator" intent="contract" details="Смета & упаковка + хранение" />);
    const field = screen.getByRole('textbox');
    fireEvent.change(field, { target: { value: 'user+test@example.org' } });
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button'));
    const link = await screen.findByRole('link', { name: 'Открыть черновик' });
    const url = new URL(link.getAttribute('href')!);
    expect(url.protocol).toBe('mailto:');
    expect(url.searchParams.get('body')).toContain('user+test@example.org');
    expect(url.searchParams.get('body')).toContain('Смета & упаковка + хранение');
    expect(url.searchParams.get('subject')).toContain('договора');
    expect(send).toHaveBeenCalledTimes(1);
    expect(send.mock.calls[0][1].method).toBe(flag ? 'POST' : 'OPTIONS');
    expect(screen.getByRole('status').textContent).toContain('не отправлена');
    fireEvent.change(field, { target: { value: 'other@example.org' } });
    expect(screen.queryByRole('status')).toBeNull();
  },
);
it('discovers the server consent version before posting when built without public settings', async () => {
  vi.stubEnv('NEXT_PUBLIC_LEADS_ENABLED', undefined);
  vi.stubEnv('NEXT_PUBLIC_LEADS_CONSENT_VERSION', undefined);
  const send = vi
    .fn()
    .mockResolvedValueOnce(
      new Response(null, { status: 204, headers: { 'X-Consent-Version': 'runtime-v2' } }),
    )
    .mockResolvedValueOnce(new Response(null, { status: 202 }));
  vi.stubGlobal('fetch', send);
  render(<LeadForm />);
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'runtime@example.test' } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button'));
  await screen.findByText('Заявка принята в обработку.');
  expect(send.mock.calls[0][1].method).toBe('OPTIONS');
  expect(send.mock.calls[0][1].body).toBeUndefined();
  expect(JSON.parse(send.mock.calls[1][1].body).consent_version).toBe('runtime-v2');
});

it('filters numeric input, preserves the decimal comma and validates URLs before submission', async () => {
  const { default: PackagingForm } = await import('@/sections/S16');
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const { container } = render(<PackagingForm />);
  const field = (name: string) => container.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
  fireEvent.input(field('width'), { target: { value: '12a,5см' } });
  expect(field('width').value).toBe('12,5');
  fireEvent.input(field('batch'), { target: { value: 'шт42' } });
  expect(field('batch').value).toBe('42');
  fireEvent.input(field('link'), { target: { value: 'https://invalid' } });
  const error = await screen.findByText(/Некорректная ссылка/);
  expect(field('link').getAttribute('aria-describedby')).toBe(error.id);
  expect(screen.queryByRole('alert')).toBeNull();
  fireEvent.input(field('link'), { target: { value: 'https://example.ru/product' } });
  await waitFor(() => expect(field('link').hasAttribute('aria-invalid')).toBe(false));
});
