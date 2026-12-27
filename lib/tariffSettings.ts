'use client';
import { useSyncExternalStore } from 'react';
import { tariffs, type Tariffs } from '@/config/tariffs';

import { applyTariffValues, tariffSchema } from './tariffValues';
import { publicPath } from './paths';

const key = 'alga-tariff-draft-v1:' + tariffSchema;
export const serverTariffsEnabled =
  process.env.NEXT_PUBLIC_ALGA_TARIFF_SERVER === '1' && process.env.NEXT_PUBLIC_STATIC_EXPORT !== '1';
const endpoint = () => publicPath('/api/tariff-settings/');
let published = '';
let loading: Promise<void> | undefined;

function refreshPublished() {
  if (!serverTariffsEnabled || loading) return;
  loading = fetch(endpoint(), { method: 'POST', cache: 'no-store' })
    .then(async (response) => {
      if (!response.ok) return;
      const data = await response.json();
      if (data.schema !== tariffSchema) return;
      applyTariffValues(data.values);
      published = JSON.stringify(data.values);
      window.dispatchEvent(new Event(key));
    })
    .catch(() => undefined)
    .finally(() => {
      loading = undefined;
    });
}

export async function publishTariffValues(values: number[], token: string) {
  applyTariffValues(values);
  const response = await fetch(endpoint(), {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify({ schema: tariffSchema, values }),
  });
  if (!response.ok)
    throw new Error(
      response.status === 401 ? 'Неверный ключ администратора.' : 'Сервер не сохранил тарифы.',
    );
  if (loading) await loading;
  published = JSON.stringify(values);
  window.dispatchEvent(new Event(key));
}

export function useTariffSettings(): Tariffs {
  const raw = useSyncExternalStore(subscribe, read, () => '');
  if (!raw) return tariffs;
  try {
    return applyTariffValues(JSON.parse(raw));
  } catch {
    return tariffs;
  }
}

export function useHasTariffDraft() {
  return useSyncExternalStore(subscribe, hasTariffDraft, () => false);
}

function hasTariffDraft() {
  try {
    return typeof window !== 'undefined' && localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function read() {
  try {
    return localStorage.getItem(key) ?? published;
  } catch {
    return published;
  }
}

function subscribe(update: () => void) {
  refreshPublished();
  window.addEventListener('storage', update);
  window.addEventListener(key, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(key, update);
  };
}

export function saveTariffDraft(values: number[] | null) {
  if (values) {
    applyTariffValues(values);
    localStorage.setItem(key, JSON.stringify(values));
  } else {
    localStorage.removeItem(key);
  }
  window.dispatchEvent(new Event(key));
}
