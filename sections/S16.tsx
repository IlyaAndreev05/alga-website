'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { copy } from '@/config/content/S16';
import { packagingSchema, type Packaging } from '@/lib/forms';
import Direct from '@/components/Direct';
import { InputField } from '@/components/FormField';
import { LeadFields, useLeadRequest } from '@/components/LeadFields';
import { Container, Section } from '@/components/ui/Primitives';
import PackingTape from './PackingTape';
import s from './S16.module.css';

const measures = [
  ['length', 'Длина, см'],
  ['width', 'Ширина, см'],
  ['height', 'Высота, см'],
  ['batch', 'Тираж, шт.'],
] as const;

function details(values: Packaging) {
  return [
    'Заявка на подбор упаковки',
    `Ссылка на товар: ${values.link}`,
    `Размеры, см: ${values.length} × ${values.width} × ${values.height}`,
    `Тираж, шт.: ${values.batch}`,
    `Хрупкий товар: ${values.fragile ? 'да' : 'нет'}`,
    `Что важно защитить: ${values.protection || 'не указано'}`,
  ].join('\n');
}

export default function S16() {
  const {
    register,
    reset,
    handleSubmit,
    formState: { errors, isReady },
  } = useForm({
    resolver: zodResolver(packagingSchema),
    defaultValues: {
      contact: '',
      consent: false,
      link: '',
      length: '',
      width: '',
      height: '',
      batch: '',
      protection: '',
      fragile: false,
    },
  });
  const request = useLeadRequest('packaging', reset);
  const pending = request.state === 'pending';
  function field(name: keyof Packaging) {
    return {
      ...register(name),
      id: `${request.prefix}-${name}`,
      readOnly: pending,
      error: errors[name]?.message,
    };
  }

  return (
    <Section id="s16" className={s.band}>
      <Container className={s.grid}>
        <div>
          <h2>{copy.title}</h2>
          <p>{copy.intro}</p>
          <p>Пришлите ссылку на товар — покажем, как его упаковать, и подготовим задание на образец.</p>
          <Direct />
          <PackingTape />
        </div>
        <form
          className={s.sheet}
          method="post"
          noValidate
          onChange={request.onChange}
          onSubmit={handleSubmit((values) => request.send(values, details(values)))}
        >
          <h3>Задание на образец упаковки</h3>
          <InputField
            {...field('link')}
            label="Ссылка на общедоступную карточку товара"
            type="url"
            maxLength={1000}
            placeholder="https://…"
            required
          />
          <div className={s.measures}>
            {measures.map(([name, label]) => (
              <InputField
                {...field(name)}
                key={name}
                label={label}
                inputMode={name === 'batch' ? 'numeric' : 'decimal'}
                maxLength={18}
                required
              />
            ))}
          </div>
          <InputField
            {...field('protection')}
            label="Что важно защитить?"
            maxLength={200}
            placeholder="Например, ручку кружки"
          />
          <label className={s.check}>
            <input {...register('fragile')} type="checkbox" disabled={pending} /> Хрупкий товар
          </label>
          <LeadFields
            request={request}
            ready={isReady}
            contact={register('contact')}
            consent={register('consent')}
            errors={errors}
            consentClass={s.check}
            requiredClass={s.required}
          />
        </form>
      </Container>
    </Section>
  );
}
