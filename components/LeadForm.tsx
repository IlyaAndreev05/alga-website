'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { leadSchema } from '@/lib/forms';
import { LeadFields, LeadStatus, useLeadRequest, type LeadSource } from './LeadFields';
import styles from './LeadForm.module.css';

type Props = { details?: string } & (
  | { source?: Exclude<LeadSource, 'packaging' | 'calculator'>; intent?: never }
  | { source: 'calculator'; intent?: 'estimate' }
);

export default function LeadForm({ source = 'hero', details = '', intent }: Props) {
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isReady },
  } = useForm({
    mode: 'onChange',
    resolver: zodResolver(leadSchema),
    defaultValues: { contact: '', consent: false },
  });
  const request = useLeadRequest(source, reset, intent);

  return (
    <>
      <form
        className={`${styles.form} ${source === 'hero' ? styles.hero : ''}`}
        method="post"
        noValidate
        onChange={request.onChange}
        onSubmit={handleSubmit((values) => request.send(values, details))}
      >
        {source !== 'final' && source !== 'first' && intent !== 'estimate' && (
          <strong>{source === 'calculator' ? 'Обсудить расчёт' : 'Получить консультацию'}</strong>
        )}
        <LeadFields
          request={request}
          ready={isReady}
          showStatus={source !== 'hero'}
          fieldsClass={source === 'hero' ? styles.heroFields : undefined}
          contact={register('contact')}
          consent={register('consent')}
          errors={errors}
          consentClass={styles.consent}
        />
      </form>
      {source === 'hero' && <LeadStatus state={request.state} draft={request.draft} />}
    </>
  );
}
