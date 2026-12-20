import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { isIP } from 'node:net';
import { isAbsolute } from 'node:path';
import { forms, initial, invalidFields } from '../config/formsSchema.ts';
import nodemailer from 'nodemailer';

const bodyLimit = 65536;
const retryDelays = [60000, 300000, 1800000];
const sourceKeys = ['formId', 'path', 'data', 'website', 'consentVersion', 'consentText'];
const plain = (o, keys) =>
  o &&
  typeof o === 'object' &&
  !Array.isArray(o) &&
  Object.keys(o).length === keys.length &&
  keys.every((k) => Object.hasOwn(o, k));
const alertOps = (code) =>
  console.error(JSON.stringify({ event: 'lead_queue', code, time: Date.now() }));
const address = /^[a-zA-Z0-9._+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]{2,}$/;

export function settings(env) {
  const keys = [
    'FORMS_SITE',
    'FORMS_FROM',
    'FORMS_TO',
    'FORMS_DB',
    'FORMS_CONSENT_VERSION',
    'FORMS_CONSENT_TEXT',
    'SMTP_HOST',
    'SMTP_PORT',
    'SMTP_TLS_MODE',
    'SMTP_USER',
    'SMTP_PASSWORD',
  ];
  if (
    keys.some((k) => !env[k]?.trim()) ||
    env.FORMS_TRANSPORT !== 'smtp' ||
    ![env.FORMS_FROM, env.FORMS_TO].every((v) => address.test(v)) ||
    !['implicit', 'starttls'].includes(env.SMTP_TLS_MODE) ||
    !/^[a-z0-9.-]+$/.test(env.FORMS_SITE) ||
    !isAbsolute(env.FORMS_DB) ||
    !(+env.SMTP_PORT > 0 && +env.SMTP_PORT <= 65535 && Number.isInteger(+env.SMTP_PORT)) ||
    env.FORMS_TIMEZONE !== 'Europe/Moscow'
  )
    throw new Error('Проверьте параметры сервера заявок');
  return {
    site: env.FORMS_SITE,
    from: env.FORMS_FROM,
    to: env.FORMS_TO,
    file: env.FORMS_DB,
    version: env.FORMS_CONSENT_VERSION,
    text: env.FORMS_CONSENT_TEXT,
    smtp: {
      host: env.SMTP_HOST,
      port: +env.SMTP_PORT,
      secure: env.SMTP_TLS_MODE === 'implicit',
      requireTLS: true,
      tls: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      disableFileAccess: true,
      disableUrlAccess: true,
      logger: false,
      debug: false,
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 30000,
    },
  };
}

export function message(cfg, row) {
  const { formId, data: v, path } = JSON.parse(row.payload);
  const [name, button] = forms[formId];
  const when = new Intl.DateTimeFormat('ru-RU', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Europe/Moscow',
  }).format(row.created);
  const text = [
    'Новая заявка №' + row.id,
    'Принята: ' + when + ' МСК',
    'Откуда: ' + cfg.site + path + ' → ' + name + ' → ' + button,
    'Форма: ' + name + ' / ' + formId,
    'Клиент: ' + v.name.trim(),
    'Как связаться: телефон ' + v.phone.trim(),
    'Услуга и схема: ' + v.service,
    v.quantity && 'Товар и объём: ' + v.quantity + ' шт., ' + v.volume + ' м³',
    v.estimate && 'Предварительная смета (со слов клиента, требует проверки):\n' + v.estimate,
    v.message.trim() && (v.service === 'FBO' ? 'Работы и сроки: ' : 'Комментарий: ') + v.message.trim(),
  ]
    .filter(Boolean)
    .join('\n');
  return {
    from: cfg.from,
    to: cfg.to,
    messageId: '<' + row.id + '@' + cfg.from.split('@')[1] + '>',
    subject: 'Новая заявка с сайта ' + cfg.site + ' — ' + v.service + ' — №' + row.id,
    text,
  };
}

export function queue(cfg, transport, notify = alertOps) {
  const db = new DatabaseSync(cfg.file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=3000;
    PRAGMA foreign_keys=ON; PRAGMA secure_delete=ON;
    CREATE TABLE IF NOT EXISTS consents(version TEXT PRIMARY KEY, body TEXT NOT NULL);
    CREATE TRIGGER IF NOT EXISTS no_consent_edit BEFORE UPDATE ON consents
      BEGIN SELECT RAISE(ABORT,'immutable'); END;
    CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY, key TEXT UNIQUE, payload TEXT NOT NULL,
      version TEXT NOT NULL REFERENCES consents(version), created INTEGER, state TEXT DEFAULT 'queued',
      next INTEGER, attempts INTEGER DEFAULT 0, accepted INTEGER);
    CREATE INDEX IF NOT EXISTS pending ON requests(state,next);
    CREATE TRIGGER IF NOT EXISTS no_payload_edit BEFORE UPDATE OF payload,version,created,key,id ON requests
      BEGIN SELECT RAISE(ABORT,'immutable'); END;`);
  db.prepare('INSERT OR IGNORE INTO consents VALUES (?,?)').run(cfg.version, cfg.text);
  if (db.prepare('SELECT body FROM consents WHERE version=?').get(cfg.version).body !== cfg.text)
    throw new Error('Изменение согласия требует новой версии');
  // One process per database. A crash after DATA must not result in automatic duplicate delivery.
  if (db.prepare("UPDATE requests SET state='uncertain' WHERE state='sending'").run().changes)
    notify('uncertain');
  const get = db.prepare('SELECT payload,version FROM requests WHERE key=?');
  const add = db.prepare(
    'INSERT INTO requests(id,key,payload,version,created,next) VALUES (?,?,?,?,?,?)',
  );
  function accept(key, input) {
    if (
      !plain(input, sourceKeys) ||
      input.website !== '' ||
      !Object.hasOwn(forms, input.formId) ||
      typeof input.formId !== 'string' ||
      input.consentVersion !== cfg.version ||
      input.consentText !== cfg.text ||
      typeof input.path !== 'string' ||
      !/^\/(alga-website\/)?((fbo|fbs|packing|storage|calculator|contacts|prices)\/?)?$/.test(
        input.path,
      ) ||
      !plain(input.data, Object.keys(initial))
    )
      return [400, {}];
    const { formId, data, path } = input;
    if (
      Object.entries(initial).some(
        ([k, v]) =>
          typeof data[k] !== typeof v ||
          (typeof v === 'string' && /[\0-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(data[k])),
      ) ||
      (formId === 'fbo' && data.service !== 'FBO') ||
      (formId === 'packing' && data.service !== 'Упаковка') ||
      (formId === 'calculator' ? !data.estimate.trim() : !!data.estimate) ||
      (data.service !== 'FBO' && (data.quantity || data.volume))
    )
      return [400, {}];
    const fields = invalidFields(data);
    if (fields.length) return [422, { fields }];
    const payload = JSON.stringify({
      formId,
      path,
      data: Object.fromEntries(Object.keys(initial).map((k) => [k, data[k]])),
    });
    const old = get.get(key);
    if (old)
      return old.payload === payload && old.version === cfg.version
        ? [200, { accepted: true, fresh: false }]
        : [409, {}];
    const now = Date.now();
    add.run(randomUUID(), key, payload, cfg.version, now, now);
    return [202, { accepted: true, fresh: true }];
  }
  let active = false;
  async function drain(now = Date.now()) {
    if (active) return;
    active = true;
    try {
      const row = db
        .prepare(
          `UPDATE requests SET state='sending',attempts=attempts+1 WHERE id=(
        SELECT id FROM requests WHERE state='queued' AND next<=? ORDER BY next LIMIT 1
      ) RETURNING *`,
        )
        .get(now);
      if (!row) return;
      let result;
      try {
        result = await transport.sendMail(message(cfg, row));
      } catch (e) {
        const certain =
          !!e.responseCode ||
          ['CONN', 'EHLO', 'HELO', 'AUTH', 'STARTTLS', 'MAIL FROM', 'RCPT TO'].includes(e.command);
        const temporary = certain && !(e.responseCode >= 500) && row.attempts <= retryDelays.length;
        const state = !certain ? 'uncertain' : temporary ? 'queued' : 'failed';
        db.prepare('UPDATE requests SET state=?,next=? WHERE id=?').run(
          state,
          now + (retryDelays[row.attempts - 1] || 0),
          row.id,
        );
        notify(temporary ? 'retry' : state);
        return;
      }
      const ok = result.accepted?.length === 1;
      db.prepare('UPDATE requests SET state=?,accepted=? WHERE id=?').run(
        ok ? 'smtp_accepted' : 'failed',
        ok ? Date.now() : null,
        row.id,
      );
      if (!ok) notify('failed');
    } finally {
      active = false;
    }
  }
  return {
    accept,
    drain,
    close: () => db.close(),
    counts: () => db.prepare('SELECT state, COUNT(*) AS n FROM requests GROUP BY state').all(),
  };
}

export function handler(cfg, q) {
  let reset = 0;
  const attempts = new Map();
  return http.createServer({ requestTimeout: 15000, headersTimeout: 10000 }, async (req, res) => {
    const send = (status, body = {}) => {
      res.writeHead(status, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
        Vary: 'Origin',
      });
      res.end(JSON.stringify(body));
    };
    try {
      if (req.url !== '/leads') return send(404);
      if (req.headers.origin !== 'https://' + cfg.site) return send(403);
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key');
      if (req.method === 'OPTIONS') return send(204);
      if (req.method !== 'POST') return send(405);
      // The loopback-only reverse proxy must overwrite this header with the remote address.
      const ip = req.headers['x-real-ip'];
      if (!isIP(ip)) return send(403);
      if (Date.now() > reset) {
        attempts.clear();
        reset = Date.now() + 300000;
      }
      if (attempts.size >= 10000 || (attempts.get(ip) || 0) >= 10) return send(429);
      attempts.set(ip, (attempts.get(ip) || 0) + 1);
      const key = req.headers['idempotency-key'] || '';
      if (!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(key)) return send(400);
      if (req.headers['content-type'] !== 'application/json') return send(415);
      if (+req.headers['content-length'] > bodyLimit) return send(413);
      let bytes = 0;
      const chunks = [];
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > bodyLimit) return send(413);
        chunks.push(chunk);
      }
      let input;
      try {
        input = JSON.parse(Buffer.concat(chunks).toString());
      } catch {
        return send(400);
      }
      return send(...q.accept(key, input));
    } catch {
      alertOps('storage');
      return send(503);
    }
  });
}

if (import.meta.main) {
  process.umask(0o077);
  const cfg = settings(process.env);
  const q = queue(cfg, nodemailer.createTransport(cfg.smtp));
  setInterval(
    () =>
      q.drain().catch(() => {
        alertOps('worker');
        process.exit(1);
      }),
    1000,
  );
  handler(cfg, q).listen(Number(process.env.PORT || 8787), '127.0.0.1');
}
