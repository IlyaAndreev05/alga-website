'use client';
import { useId, useRef, useState, useEffect, type ReactNode, type FormEvent } from 'react';
import { consentVersion, consentText, formCopy as t, leadsEnabled, leadsApi } from '@/config/forms';
import {
  forms,
  initial,
  invalidFields,
  isFbo,
  messages,
  services,
  type FormID,
  type Lead,
} from '@/config/formsSchema';
import { publicPath } from '@/lib/paths';
import { track } from '@/config/analytics';
import s from './LeadForm.module.css';
export { leadsEnabled };
type Props = { formId: FormID; service?: string; estimate?: string };
type Issue = keyof typeof messages;
type APIError = Exclude<Issue, keyof Lead>;
const Star = () => (
  <span className={s.star} aria-hidden="true">
    *
  </span>
);

export function FormField({
  id,
  title,
  required,
  children,
}: {
  id: string;
  title: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={s.field}>
      <label htmlFor={id}>
        {title}
        {required && (
          <>
            {' '}
            <Star />
          </>
        )}
      </label>
      {children}
    </div>
  );
}

export function FormErrors({ prefix, errors }: { prefix: string; errors: Issue[] }) {
  if (!errors.length) return null;
  return (
    <div role="alert" className={s.errors}>
      <strong>
        {t.errors} ({errors.length})
      </strong>
      <ul>
        {errors.map((k) => (
          <li id={prefix + k + '-error'} key={k}>
            {Object.hasOwn(initial, k) && k !== 'estimate' ? (
              <button type="button" onClick={() => document.getElementById(prefix + k)?.focus()}>
                {messages[k]}
              </button>
            ) : (
              messages[k]
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LeadForm(props: Props) {
  // Never send a native fallback POST to the static host before React hydrates.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return leadsEnabled && ready ? <Form {...props} /> : null;
}

function Form({ formId, service, estimate = '' }: Props) {
  const id = useId() + '-';
  const ref = useRef<HTMLFormElement>(null);
  const busy = useRef(false);
  const request = useRef({ json: '', key: '' });
  const [values, setValues] = useState(initial);
  const [tried, setTried] = useState(false);
  const [pending, setPending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [problem, setProblem] = useState<APIError>();
  const fixed = service || (formId === 'fbo' ? 'FBO' : formId === 'packing' ? 'Упаковка' : '');
  const data = { ...values, service: fixed || values.service, estimate };
  const fbo = isFbo(data);
  const specifics = fbo && !estimate;
  if (!specifics) {
    data.quantity = '';
    data.volume = '';
  }
  const issues: Issue[] = tried ? invalidFields(data) : [];
  if (problem) issues.push(problem);

  useEffect(() => {
    const form = ref.current;
    if (!form || !estimate || formId !== 'calculator' || success) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        observer.disconnect();
        track('calc_to_form', { form_id: formId });
      }
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, [formId, !!estimate, success]);

  function bind(key: keyof Lead, required = true) {
    const invalid = issues.includes(key);
    return {
      className: 'ym-disable-keys',
      id: id + key,
      name: key,
      disabled: pending,
      required,
      'aria-invalid': invalid,
      'aria-describedby': invalid ? id + key + '-error' : undefined,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const next = key === 'consent' ? (e.target as HTMLInputElement).checked : e.target.value;
        setValues((v) => ({ ...v, [key]: next }));
        setProblem(undefined);
      },
    };
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current || success) return;
    setTried(true);
    setProblem(undefined);
    track('form_submit_attempt', { form_id: formId });
    const invalid = invalidFields(data);
    if (invalid.length) {
      track('form_validation_error', {
        form_id: formId,
        error_code: invalid[0] === 'consent' ? 'consent' : !data[invalid[0]] ? 'required' : 'format',
      });
      requestAnimationFrame(() => document.getElementById(id + invalid[0])?.focus());
      return;
    }
    busy.current = true;
    setPending(true);
    function fail(code: APIError) {
      setProblem(code);
      track('form_submit_error', { form_id: formId, error_code: code });
    }
    try {
      const json = JSON.stringify({
        formId,
        data,
        path: location.pathname,
        consentVersion,
        consentText,
        website: new FormData(event.currentTarget).get('website'),
      });
      if (json !== request.current.json) request.current = { json, key: crypto.randomUUID() };
      const res = await fetch(leadsApi, {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        referrerPolicy: 'no-referrer',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': request.current.key },
        body: json,
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) {
        if (res.status === 422) {
          const body = await res.json();
          if (Array.isArray(body.fields)) {
            const keys = (body.fields as string[]).filter((k) => Object.hasOwn(initial, k));
            if (keys.length) {
              setServerIssues(keys as (keyof Lead)[]);
              track('form_validation_error', { form_id: formId, error_code: 'invalid' });
              return;
            }
          }
        }
        fail(res.status === 429 ? 'rate_limit' : res.status >= 500 ? 'server' : 'invalid');
        return;
      }
      const result = await res.json();
      if (result?.accepted !== true || typeof result.fresh !== 'boolean') {
        fail('server');
        return;
      }
      setSuccess(true);
      if (result.fresh) track('lead_success', { form_id: formId });
    } catch {
      fail('network');
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  const [serverIssues, setServerIssues] = useState<(keyof Lead)[]>([]);
  for (const k of serverIssues) if (!issues.includes(k)) issues.push(k);
  if (success)
    return (
      <div role="status" className={s.form}>
        {t.success}
      </div>
    );
  return (
    <form
      className={s.form}
      data-form={formId}
      ref={ref}
      noValidate
      onSubmit={submit}
      onChange={() => setServerIssues([])}
      aria-busy={pending}
      aria-labelledby={id + 'title'}
      method="post"
    >
      <div id={id + 'title'} className={s.title}>
        {t.heading}
      </div>
      <input className="ym-disable-keys" name="website" tabIndex={-1} autoComplete="off" hidden />
      <FormField id={id + 'name'} title={t.name} required>
        <input {...bind('name')} value={values.name} maxLength={100} autoComplete="name" />
      </FormField>
      <FormField id={id + 'phone'} title={t.phone} required>
        <input
          {...bind('phone')}
          type="tel"
          value={values.phone}
          maxLength={30}
          autoComplete="tel"
          placeholder={t.examplePhone}
        />
      </FormField>
      {!fixed && (
        <FormField id={id + 'service'} title={t.service} required>
          <div className={s.select}>
            <select {...bind('service')} value={values.service}>
              <option value="">{t.choose}</option>
              {services.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </div>
        </FormField>
      )}
      {specifics && (
        <>
          <FormField id={id + 'quantity'} title={t.quantity} required>
            <input {...bind('quantity')} inputMode="numeric" maxLength={9} value={values.quantity} />
          </FormField>
          <FormField id={id + 'volume'} title={t.volume} required>
            <input {...bind('volume')} inputMode="decimal" maxLength={10} value={values.volume} />
          </FormField>
        </>
      )}
      <FormField id={id + 'message'} title={fbo ? t.task : t.message} required={specifics}>
        <textarea
          {...bind('message', specifics)}
          value={values.message}
          maxLength={1500}
          placeholder={fbo ? t.exampleTask : undefined}
        />
      </FormField>
      <div className={s.check}>
        <input {...bind('consent')} type="checkbox" checked={values.consent} />
        <div>
          <label htmlFor={id + 'consent'}>
            <a href={publicPath(t.consentUrl)} target="_blank" rel="noopener">
              {t.consent}
            </a>{' '}
            <Star />
          </label>
          <br />
          <a href={publicPath(t.policyUrl)} target="_blank" rel="noopener">
            {t.policy}
          </a>
        </div>
      </div>
      <small>
        <Star /> {t.note}
      </small>
      <FormErrors prefix={id} errors={issues} />
      <button className={s.submit} type="submit" disabled={pending}>
        {pending ? t.pending : problem ? t.retry : forms[formId][1]}
      </button>
    </form>
  );
}
