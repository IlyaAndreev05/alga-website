'use client';

import { useId, useRef, useState } from 'react';
import type { FieldErrors, UseFormRegisterReturn } from 'react-hook-form';
import { site } from '@/config/site';
import { publicPath } from '@/lib/paths';
import { contactType, maskContact, validVersion, type Lead } from '@/lib/forms';
import { FormErrors, InputField } from './FormField';
import { Button } from './ui/Action';

const sources = {
  calculator: { block: 'Расчёт стоимости', cta: 'Отправить расчёт' },
  first: { block: 'Первая партия', cta: 'Отправить заявку' },
  hero: { block: 'Первый экран', cta: 'Получить консультацию' },
  partners: { block: 'Партнёрам', cta: 'Оставить заявку' },
  final: { block: 'Финальный блок', cta: 'Оставить заявку' },
  packaging: { block: 'Подбор упаковки', cta: 'Отправить заявку на упаковку' },
} as const;

export type LeadSource = keyof typeof sources;
type State = 'idle' | 'pending' | 'success' | 'error' | 'disabled';

export function useLeadRequest(source: LeadSource, reset: () => void, intent?: 'contract') {
  const request =
    intent === 'contract'
      ? { block: 'Запрос договора по смете', cta: 'Запросить договор' }
      : sources[source];
  const prefix = useId();
  const version = process.env.NEXT_PUBLIC_LEADS_CONSENT_VERSION || '';
  const enabled = process.env.NEXT_PUBLIC_LEADS_ENABLED === '1' && validVersion(version);
  const [state, setState] = useState<State>(enabled ? 'idle' : 'disabled');
  const pending = useRef(false);
  const attempt = useRef<{ payload: string; key: string } | null>(null);

  async function send({ contact, consent }: Lead, details: string) {
    if (!enabled || pending.current) return;
    pending.current = true;
    setState('pending');
    try {
      const payload = JSON.stringify({
        form_id: source,
        ...request,
        path: window.location.pathname,
        details,
        contact_type: contactType(contact),
        contact,
        consent,
        consent_version: version,
        website: '',
      });
      if (attempt.current?.payload !== payload) attempt.current = { payload, key: crypto.randomUUID() };
      const response = await fetch(publicPath('/api/leads/'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': attempt.current.key,
        },
        body: payload,
      });
      if (response.status !== 202) throw new Error('not accepted');
      reset();
      attempt.current = null;
      setState('success');
    } catch {
      setState('error');
    } finally {
      pending.current = false;
    }
  }

  return {
    prefix,
    send,
    state,
    cta: request.cta,
    onChange() {
      if (state === 'success' || state === 'error') setState('idle');
    },
  };
}

type FieldsProps = {
  request: Pick<ReturnType<typeof useLeadRequest>, 'prefix' | 'state' | 'cta'>;
  contact: UseFormRegisterReturn<'contact'>;
  consent: UseFormRegisterReturn<'consent'>;
  errors: FieldErrors<Lead>;
  consentClass: string;
  requiredClass?: string;
  ready?: boolean;
  showStatus?: boolean;
};

export function LeadFields({
  request,
  contact,
  consent,
  errors,
  consentClass,
  requiredClass,
  ready = true,
  showStatus = true,
}: FieldsProps) {
  const { prefix, state, cta } = request;
  const consentId = `${prefix}-consent`;
  const summary: Record<string, string> = {};
  for (const [name, error] of Object.entries(errors)) {
    if (typeof error?.message === 'string') summary[name] = error.message;
  }
  const pending = state === 'pending';
  return (
    <>
      <InputField
        {...contact}
        label="Телефон или email"
        id={`${prefix}-contact`}
        autoComplete="on"
        autoCapitalize="none"
        spellCheck={false}
        required
        readOnly={pending}
        maxLength={254}
        placeholder="+7 (999) 123-45-67"
        error={errors.contact?.message}
        onBlur={(event) => {
          event.currentTarget.value = maskContact(event.currentTarget.value);
          void contact.onBlur(event);
        }}
      />
      <label className={consentClass}>
        <input
          {...consent}
          id={consentId}
          type="checkbox"
          required
          disabled={pending}
          aria-invalid={Boolean(errors.consent)}
          aria-describedby={errors.consent ? `${consentId}-error` : undefined}
        />
        <span>
          Согласен на <a href={publicPath('/consent/')}>обработку персональных данных</a>{' '}
          <b aria-hidden="true" className={requiredClass}>
            *
          </b>
        </span>
      </label>
      {errors.consent && (
        <p className="form-field-error" id={`${consentId}-error`}>
          {errors.consent.message}
        </p>
      )}
      <FormErrors errors={summary} prefix={prefix} />
      <Button
        variant="primary"
        type="submit"
        disabled={!ready || state === 'disabled' || pending}
        loading={pending}
      >
        {pending ? 'Отправляем…' : cta}
      </Button>
      {showStatus && <LeadStatus state={state} />}
    </>
  );
}

export function LeadStatus({ state }: { state: State }) {
  if (state === 'idle' || state === 'pending') return null;
  return (
    <p role="status" className="form-status" data-state={state}>
      {state === 'success' ? (
        'Заявка принята в обработку.'
      ) : (
        <>
          {state === 'disabled'
            ? 'Онлайн-заявки временно недоступны.'
            : 'Не удалось отправить заявку. Попробуйте ещё раз.'}{' '}
          Позвоните <a href={site.phoneHref}>{site.phone}</a> или напишите{' '}
          <a href={`mailto:${site.email}`}>{site.email}</a>.
        </>
      )}
    </p>
  );
}
