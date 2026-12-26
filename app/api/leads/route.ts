import { createHash } from 'node:crypto';
import nodemailer from 'nodemailer';
import { leadSchema, mailbox, contactType, leadsEnabled } from '../../../lib/forms.ts';

// No GET: Next skips this route on static export. force-static would hide request headers.
const forms = ['hero', 'partners', 'final', 'packaging', 'calculator', 'first'];
const hash = (value: string) => createHash('sha256').update(value).digest('hex');
const response = (status: number) => new Response(null, { status });

async function body(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 40_960) {
      void reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)));
}

function valid(value: unknown, version: string): value is Record<string, string | boolean> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const {
    form_id,
    contact_type,
    contact,
    consent,
    consent_version,
    website,
    path,
    block,
    cta,
    details = '',
  } = value as Record<string, unknown>;
  if (
    typeof form_id !== 'string' ||
    !forms.includes(form_id) ||
    website !== '' ||
    consent !== true ||
    consent_version !== version
  )
    return false;
  if (
    ![path, block, cta].every(
      (v) => typeof v === 'string' && v.trim() && v.length <= 256 && !/[\p{Cc}]/u.test(v),
    ) ||
    typeof path !== 'string' ||
    !/^\/(?!\/)/.test(path) ||
    typeof details !== 'string' ||
    details.length > 6000 ||
    /[^\P{Cc}\r\n\t]/u.test(details)
  )
    return false;
  const parsed = leadSchema.safeParse({ contact, consent });
  return (
    parsed.success &&
    parsed.data.contact === contact &&
    contact_type === contactType(parsed.data.contact)
  );
}

// Bounded per-process memory; shared limits across replicas belong at the reverse proxy.
type Attempt = { expires: number; digest: string; remaining: string[]; pending?: Promise<number> };
const attempts = new Map<string, Attempt>();
let recent: { time: number; contact: string }[] = [];

async function deliver(
  attempt: Attempt,
  text: string,
  from: string,
  host: string,
  port: number,
  secure: boolean,
) {
  try {
    const user = process.env.SMTP_USER;
    const transport = nodemailer.createTransport({
      host,
      port,
      secure,
      requireTLS: !secure && !['127.0.0.1', 'localhost', '::1'].includes(host),
      auth: user ? { user, pass: process.env.SMTP_PASSWORD } : undefined,
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 10000,
    });
    const result = await transport.sendMail({
      from,
      to: attempt.remaining,
      subject: 'Заявка с сайта АЛГА',
      text,
    });
    attempt.remaining = attempt.remaining.filter((address) => !result.accepted.includes(address));
    return attempt.remaining.length ? 502 : 202;
  } catch {
    return 502;
  } finally {
    attempt.pending = undefined;
  }
}

function currentConsent() {
  const { NEXT_PUBLIC_LEADS_CONSENT_VERSION: version = '', NEXT_PUBLIC_LEADS_ENABLED: flag } =
    process.env;
  return leadsEnabled(flag, version) ? version : null;
}
export function OPTIONS() {
  const version = currentConsent();
  return new Response(null, {
    status: version ? 204 : 503,
    headers: {
      Allow: 'OPTIONS, POST',
      'Cache-Control': 'no-store',
      ...(version ? { 'X-Consent-Version': version } : {}),
    },
  });
}
export async function POST(request: Request) {
  const version = currentConsent();
  if (!version) return response(503);
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json')
    return response(415);
  const key = request.headers.get('idempotency-key');
  if (!key || !/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(key)) return response(400);
  const lead = await body(request).catch(() => null);
  if (!valid(lead, version)) return response(400);

  const {
    SMTP_HOST: host,
    SMTP_SECURE: secure,
    SMTP_USER: user,
    SMTP_PASSWORD: password,
    LEADS_FROM: from,
  } = process.env;
  const port = Number(process.env.SMTP_PORT);
  const recipients = (process.env.LEADS_TO || '').split(',').map((address) => address.trim());
  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !/^(true|false|1|0)$/.test(secure || '') ||
    Boolean(user) !== Boolean(password) ||
    !from ||
    !mailbox(from) ||
    recipients.length < 1 ||
    recipients.length > 20 ||
    !recipients.every(mailbox) ||
    new Set(recipients.map((address) => address.toLowerCase())).size !== recipients.length
  )
    return response(503);

  const now = Date.now();
  for (const [id, entry] of attempts) if (!entry.pending && entry.expires <= now) attempts.delete(id);
  const text = [
    `Форма: ${lead.form_id}`,
    `Страница: ${lead.path}`,
    `Блок: ${lead.block}`,
    `Кнопка: ${lead.cta}`,
    `Контакт (${lead.contact_type}): ${lead.contact}`,
    `Согласие: да (${version})`,
    '',
    lead.details || '',
  ].join('\n');
  const digest = hash(JSON.stringify([recipients, text]));
  const attempt = attempts.get(key) ?? {
    digest,
    expires: now + 900_000,
    remaining: recipients,
    pending: undefined,
  };
  if (attempt.digest !== digest) return response(409);
  if (!attempt.remaining.length) return response(202);
  if (attempt.pending) return response(await attempt.pending);
  const contact = hash(
    lead.contact_type === 'phone'
      ? String(lead.contact).replace(/\D/g, '')
      : String(lead.contact).toLowerCase(),
  );
  recent = recent.filter((item) => item.time > now - 60_000);
  if (recent.length >= 30 || recent.filter((item) => item.contact === contact).length >= 3)
    return response(429);
  recent.push({ time: now, contact });
  attempts.set(key, attempt);
  attempt.pending = deliver(
    attempt,
    `${text}\n\nДата: ${new Date(now).toISOString()}`,
    from,
    host,
    port,
    secure === 'true' || secure === '1',
  );
  return response(await attempt.pending);
}
