'use client';
import { useId, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { calculator as copy } from '@/config/calculator';
import {
  estimateText,
  formatMoney,
  type CalculationInput,
  type CalculationResult,
} from '@/lib/calculation';
import { Button, LinkButton, IconButton } from './ui/Action';
import LeadForm from './LeadForm';
import dialogStyles from './LeadDialog.module.css';
import styles from './EstimateActions.module.css';

type Props = { input: CalculationInput; result: CalculationResult; standalone: boolean };
const formats = { png: 'PNG', pdf: 'PDF', xlsx: 'Excel' } as const;
type Format = keyof typeof formats;

// The lead API accepts at most 6,000 characters. For large orders retain operation IDs and quantities.
function leadDetails(input: CalculationInput, result: CalculationResult, text: string) {
  if (text.length <= 6000) return text;
  return [
    input.scheme,
    ...result.metrics.map((metric) => metric.label + ' ' + metric.value),
    ...result.lines.map((line) =>
      [
        line.id,
        line.quantity,
        line.unit,
        line.amount === null ? copy.unknown : formatMoney(line.amount),
      ].join(' '),
    ),
    copy.total + ' ' + (result.total === null ? copy.individual : formatMoney(result.total)),
  ].join('\n');
}

function EstimateRequest({ details }: { details: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const heading = useId();
  return (
    <>
      <Button
        ref={trigger}
        variant="primary"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
      >
        Обсудить поставку
      </Button>
      <dialog
        ref={ref}
        className={dialogStyles.dialog}
        aria-labelledby={heading}
        onClose={() => trigger.current?.focus({ preventScroll: true })}
      >
        <IconButton
          className={dialogStyles.close}
          aria-label="Закрыть"
          onClick={() => ref.current?.close()}
        >
          <X aria-hidden size="var(--icon-md)" />
        </IconButton>
        <h2 id={heading}>Обсудить поставку</h2>
        <LeadForm source="calculator" intent="estimate" details={details} />
      </dialog>
    </>
  );
}

export function EstimateActions({ input, result, standalone }: Props) {
  const [busy, setBusy] = useState<Format | null>(null);
  const [failed, setFailed] = useState(false);
  const text = estimateText(input, result);
  const details = leadDetails(input, result, text);
  async function save(format: Format) {
    if (busy) return;
    setBusy(format);
    setFailed(false);
    try {
      const { exportEstimate } = await import('@/lib/exportEstimate');
      await exportEstimate(format, input, result);
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  }
  return (
    <>
      <div className={styles.save} role="group" aria-label="Скачать смету">
        <strong>
          <Download size="var(--icon-sm)" aria-hidden />
          Скачать смету
        </strong>
        <div className={styles.actions}>
          {(Object.keys(formats) as Format[]).map((format) => (
            <Button
              key={format}
              variant="light"
              disabled={busy !== null}
              loading={busy === format}
              onClick={() => save(format)}
            >
              {formats[format]}
            </Button>
          ))}
          <LinkButton
            variant="light"
            data-goal="estimate_download"
            href={'data:text/plain;charset=utf-8,' + encodeURIComponent('\ufeff' + text)}
            download={copy.filename}
          >
            TXT
          </LinkButton>
        </div>
        <span role="status">
          {busy
            ? 'Готовим файл ' + formats[busy] + '…'
            : failed
              ? 'Не удалось сохранить файл. Повторите попытку или скачайте TXT.'
              : ''}
        </span>
      </div>
      {standalone ? (
        <LeadForm source="calculator" details={details} />
      ) : (
        <EstimateRequest details={details} />
      )}
    </>
  );
}
