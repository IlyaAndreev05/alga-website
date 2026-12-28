'use client';

import { useId, useRef, useState } from 'react';
import type { FieldErrors, UseFormRegisterReturn } from 'react-hook-form';
import { site } from '@/config/site';
import { publicPath } from '@/lib/paths';
import { contactType, maskContact, leadsEnabled, type Lead } from '@/lib/forms';
import { InputField, RequiredMark } from './FormField';
import { Button } from './ui/Action';

const sources = {
  calculator: { block: 'Расчёт стоимости', cta: 'Отправить расчёт' },
  first: { block: 'Первая партия', cta: 'Отправить заявку' },
  hero: { block: 'Первый экран', cta: 'Получить консультацию' },
  partners: { block: 'Партнёрам', cta: 'Оставить заявку' },
  final: { block: 'Финальный блок', cta: 'Связаться с командой' },
  packaging: { block: 'Подбор упаковки', cta: 'Отправить заявку на упаковку' },
} as const;

export type LeadSource = keyof typeof sources;
type State = 'idle' | 'pending' | 'success' | 'error' | 'disabled' | 'draft';

export function useLeadRequest(source: LeadSource, reset: () => void, intent?: 'estimate') {
  const request =
    intent === 'estimate' ? { block: 'Обсуждение сметы', cta: 'Отправить смету' } : sources[source];
  const prefix = useId();
  const version = process.env.NEXT_PUBLIC_LEADS_CONSENT_VERSION || '';
  const flag = process.env.NEXT_PUBLIC_LEADS_ENABLED;
  const enabled = leadsEnabled(flag, version);
  const discover = (!flag || flag === '1') && !version;
  const local = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1' && (enabled || discover);
  const [draft, setDraft] = useState<string>();
  const [state, setState] = useState<State>(enabled || discover ? 'idle' : 'disabled');
  const pending = useRef(false);
  const attempt = useRef<{ payload: string; key: string } | null>(null);

  async function send({ contact, consent }: Lead, details: string) {
    if (pending.current) return;
    function prepareDraft() {
      const subject = 'АЛГА — ' + request.block;
      const body = [
        request.cta,
        'Для связи: ' + contact,
        details,
        'Согласен на обработку персональных данных для ответа на обращение.',
      ]
        .filter(Boolean)
        .join('\r\n');
      setDraft(
        `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
      );
      setState('draft');
    }
    if (local) return prepareDraft();
    if (!enabled && !discover) return;
    pending.current = true;
    setState('pending');
    try {
      let consentVersion = version;
      if (discover) {
        const settings = await fetch(publicPath('/api/leads/'), {
          method: 'OPTIONS',
          cache: 'no-store',
        });
        consentVersion = settings.headers.get('X-Consent-Version') || '';
        if (!settings.ok || !leadsEnabled(flag, consentVersion)) return prepareDraft();
      }
      const payload = JSON.stringify({
        form_id: source,
        ...request,
        path: window.location.pathname,
        details,
        contact_type: contactType(contact),
        contact,
        consent,
        consent_version: consentVersion,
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
      if ([404, 405, 503].includes(response.status)) return prepareDraft();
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
    draft,
    cta: local ? 'Подготовить письмо' : request.cta,
    onChange() {
      if (state === 'draft') setDraft(undefined);
      if (state !== 'disabled' && state !== 'pending') setState('idle');
    },
  };
}

type FieldsProps = {
  request: Pick<ReturnType<typeof useLeadRequest>, 'prefix' | 'state' | 'cta'> & { draft?: string };
  contact: UseFormRegisterReturn<'contact'>;
  consent: UseFormRegisterReturn<'consent'>;
  errors: FieldErrors<Lead>;
  consentClass: string;
  ready?: boolean;
  showStatus?: boolean;
  fieldsClass?: string;
  externalErrors?: boolean;
};

export function LeadFields({
  request,
  contact,
  consent,
  errors,
  consentClass,
  ready = true,
  showStatus = true,
  fieldsClass,
  externalErrors = false,
}: FieldsProps) {
  const { prefix, state, cta } = request;
  const consentId = `${prefix}-consent`;
  const pending = state === 'pending';
  const fields = (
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
        error={externalErrors ? undefined : errors.contact?.message}
        aria-invalid={Boolean(errors.contact)}
        aria-describedby={externalErrors && errors.contact ? `${prefix}-contact-error` : undefined}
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
          Согласен на{' '}
          <a href={publicPath('/consent/')} target="_blank" rel="noopener noreferrer">
            обработку персональных данных
          </a>{' '}
          <RequiredMark />
        </span>
      </label>
      {!externalErrors && errors.consent && (
        <p className="form-field-error" id={`${consentId}-error`}>
          {errors.consent.message}
        </p>
      )}
    </>
  );
  return (
    <>
      {fieldsClass ? <div className={fieldsClass}>{fields}</div> : fields}
      <Button
        variant="primary"
        type="submit"
        disabled={!ready || state === 'disabled' || pending}
        loading={pending}
      >
        {pending ? 'Отправляем…' : cta}
      </Button>
      {showStatus && <LeadStatus state={state} draft={request.draft} />}
    </>
  );
}

export function LeadStatus({ state, draft }: { state: State; draft?: string }) {
  if (state === 'draft' && draft)
    return (
      <p
        role="status"
        className="form-status ym-hide-content"
        data-state="draft"
        data-analytics-ignore=""
      >
        Заявка ещё не отправлена. <a href={draft}>Открыть черновик</a>. Проверьте текст и нажмите
        «Отправить» в почтовом приложении. Если оно не открылось, напишите на {site.email}.
      </p>
    );
  if (state === 'idle' || state === 'pending') return null;
  return (
    <p role="status" className="form-status" data-state={state}>
      {state === 'success' ? (
        'Заявка принята в обработку.'
      ) : (
        <>
          {state === 'disabled'
            ? 'Для связи с командой используйте телефон или почту.'
            : 'Не удалось отправить заявку. Попробуйте ещё раз.'}{' '}
          Позвоните <a href={site.phoneHref}>{site.phone}</a> или напишите{' '}
          <a href={`mailto:${site.email}`}>{site.email}</a> или в <a href={site.max}>MAX</a>.
        </>
      )}
    </p>
  );
}
