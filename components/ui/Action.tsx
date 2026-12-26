import Link from 'next/link';
import type { ComponentProps } from 'react';

const variants = {
  primary: 'btn hot',
  secondary: 'btn',
  light: 'btn light',
  outline: 'btn outline',
  plain: '',
} as const;

type Appearance = { variant?: keyof typeof variants; className?: string };

function actionClass({ variant = 'secondary', className }: Appearance) {
  return [variants[variant], className].filter(Boolean).join(' ') || undefined;
}

type ButtonProps = ComponentProps<'button'> & Appearance & { loading?: boolean };

export function Button({
  variant,
  className,
  loading,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={actionClass({ variant, className })}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    />
  );
}

export function IconButton(props: ButtonProps & { 'aria-label': string }) {
  return <Button variant="plain" {...props} />;
}

type LinkProps = ComponentProps<'a'> & Appearance & { href: string };

/** Internal routes use unprefixed Next paths. Phone, mail and hash links remain native. */
export function LinkButton({ variant, className, href, ...props }: LinkProps) {
  const appearance = actionClass({ variant, className });
  return href.startsWith('/') && !href.startsWith('//') && !props.download ? (
    <Link href={href} className={appearance} {...props} />
  ) : (
    <a href={href} className={appearance} {...props} />
  );
}
