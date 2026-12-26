import type { ComponentProps, ReactNode } from 'react';
import s from './Primitives.module.css';

function classes(base: string, extra?: string) {
  return [base, extra].filter(Boolean).join(' ') || undefined;
}

type Block = ComponentProps<'div'>;

export function Section({ className, ...props }: ComponentProps<'section'>) {
  return <section className={classes('section', className)} {...props} />;
}

export function Container({ className, ...props }: Block) {
  return <div className={classes('wrap', className)} {...props} />;
}

export function Stack({ className, ...props }: Block) {
  return <div className={classes(s.stack, className)} {...props} />;
}

export function Grid({ className, ...props }: Block) {
  return <div className={classes(s.grid, className)} {...props} />;
}

export function Card({ className, ...props }: Block) {
  return <div className={classes(s.card, className)} {...props} />;
}

export function Divider({ className, ...props }: ComponentProps<'hr'>) {
  return <hr className={classes(s.divider, className)} {...props} />;
}

type HeadingProps = ComponentProps<'h2'> & { level: 1 | 2 | 3 | 4 | 5 | 6 };

export function Heading({ level, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return <Tag {...props} />;
}

const tones = { body: '', muted: s.muted, small: 'small', lead: 'lead', kicker: 'kicker' };

export function Text({
  tone = 'body',
  className,
  ...props
}: ComponentProps<'p'> & { tone?: keyof typeof tones }) {
  return <p className={classes(tones[tone], className)} {...props} />;
}

export function Badge({ className, ...props }: ComponentProps<'span'>) {
  return <span className={classes(s.badge, className)} {...props} />;
}

export function Alert({
  tone = 'info',
  className,
  ...props
}: Block & { tone?: 'success' | 'error' | 'info' }) {
  return (
    <div
      className={classes(s.alert, className)}
      role={tone === 'error' ? 'alert' : 'status'}
      data-tone={tone}
      {...props}
    />
  );
}

type AccordionProps = Omit<ComponentProps<'details'>, 'title'> & {
  title: ReactNode;
  summaryClassName?: string;
};

export function Accordion({ title, summaryClassName, children, ...props }: AccordionProps) {
  return (
    <details {...props}>
      <summary className={summaryClassName}>{title}</summary>
      {children}
    </details>
  );
}
