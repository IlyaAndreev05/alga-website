'use client';
import { useId, useState } from 'react';
import { tariffs } from '@/config/tariffs';
import {
  publishTariffValues,
  saveTariffDraft,
  serverTariffsEnabled,
  useTariffSettings,
} from '@/lib/tariffSettings';
import { tariffValues } from '@/lib/tariffValues';
import { formatNumber } from '@/lib/calculation';
import { InputField } from './FormField';
import { Button, LinkButton } from './ui/Action';
import { Container, Heading, Section, Stack } from './ui/Primitives';

const labels = [
  ...tariffs.operations.map((op) => op.id + ' · ' + op.name + ' · ' + op.description + ' · ₽'),
  ...tariffs.discounts.map(
    (tier) => 'Скидка FBS от ' + formatNumber(tier.min) + ' отгрузок в неделю, %',
  ),
  'Скидка на складские работы по договору, %',
  ...tariffs.factors.map((factor) => 'Коэффициент · ' + factor.name),
];

export function TariffEditor() {
  const id = useId();
  const settings = useTariffSettings();
  const [values, setValues] = useState<Record<number, string>>({});
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const base = tariffValues(settings);
  const [checked, setChecked] = useState(false);
  function enteredValues() {
    return base.map((value, i) =>
      values[i] === undefined ? value : values[i].trim() ? Number(values[i].replace(',', '.')) : NaN,
    );
  }
  function fieldError(value: number, index: number) {
    const price = index < tariffs.operations.length;
    const discount = !price && index <= tariffs.operations.length + tariffs.discounts.length;
    const min = price || discount ? 0 : 0.001;
    const max = price ? 1000000000 : 100;
    return !Number.isFinite(value) || value < min || value > max
      ? 'Введите число от ' + formatNumber(min) + ' до ' + formatNumber(max) + '.'
      : undefined;
  }
  const entered = enteredValues();
  function validate() {
    setChecked(true);
    setMessage('');
    return entered.some(fieldError) ? null : entered;
  }
  async function publish() {
    const entered = validate();
    if (!entered) return;
    setBusy(true);
    try {
      await publishTariffValues(entered, token);
      saveTariffDraft(null);
      setValues({});
      setToken('');
      setMessage('Тарифы опубликованы для посетителей.');
      setFailed(false);
    } catch (error) {
      setMessage(
        error instanceof Error && error.message
          ? error.message
          : 'Проверьте значения и повторите публикацию.',
      );
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  function save() {
    const entered = validate();
    if (!entered) return;
    try {
      saveTariffDraft(entered);
      setValues({});
      setMessage('Черновик сохранён. Калькулятор и список услуг используют его в этом браузере.');
      setFailed(false);
    } catch {
      setMessage('Не удалось сохранить черновик. Проверьте доступ к хранилищу браузера.');
      setFailed(true);
    }
  }
  return (
    <Section>
      <Container>
        <Stack>
          <Heading level={1}>Редактор тарифов</Heading>
          <p>
            Проверяйте изменения в черновике. Они действуют только в этом браузере. Публикация общих
            ставок доступна при подключённом сервере. CSV содержит исходный прайс.
          </p>
          <LinkButton href="/calculator/">Открыть калькулятор</LinkButton>
          {labels.map((label, i) => (
            <InputField
              key={label}
              id={id + '-' + i}
              label={label}
              inputMode="decimal"
              error={checked ? fieldError(entered[i], i) : undefined}
              value={values[i] ?? String(base[i])}
              onChange={(event) => setValues((prev) => ({ ...prev, [i]: event.target.value }))}
            />
          ))}
          <Button variant="primary" onClick={save}>
            Сохранить черновик
          </Button>
          <Button
            variant="light"
            onClick={() => {
              try {
                saveTariffDraft(null);
                setValues({});
                setFailed(false);
                setMessage('Восстановлены утверждённые тарифы.');
              } catch {
                setFailed(true);
                setMessage('Не удалось очистить черновик.');
              }
            }}
          >
            Восстановить утверждённые тарифы
          </Button>
          {serverTariffsEnabled && (
            <>
              <InputField
                label="Ключ администратора"
                type="password"
                autoComplete="off"
                value={token}
                onChange={(event) => setToken(event.target.value)}
              />
              <Button disabled={!token} loading={busy} onClick={publish}>
                Опубликовать тарифы
              </Button>
            </>
          )}
          {message && (
            <p role={failed ? 'alert' : 'status'} className={failed ? 'form-errors' : undefined}>
              {message}
            </p>
          )}
        </Stack>
      </Container>
    </Section>
  );
}
