import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createServer } from 'node:net';
import { createInterface } from 'node:readline';
import test from 'node:test';
import { POST, OPTIONS } from '../app/api/leads/route.ts';

test('LeadForm → POST → оба SMTP-получателя', async (t) => {
  const messages = [];
  let rejectSecond = false;
  const server = createServer((socket) => {
    const recipients = [];
    let data = false;
    socket.write('220 localhost\r\n');
    createInterface({ input: socket, crlfDelay: Infinity }).on('line', (line) => {
      if (data) {
        if (line !== '.') return;
        messages.push(recipients);
        data = false;
      } else if (line.startsWith('RCPT TO:')) {
        const address = line.match(/<(.+)>/)[1];
        if (rejectSecond && address === 'b@example.test') return socket.write('550 rejected\r\n');
        recipients.push(address);
      } else if (line === 'DATA') {
        data = true;
        return socket.write('354 send data\r\n');
      } else if (line === 'QUIT') return socket.end('221 bye\r\n');
      socket.write('250 OK\r\n');
    });
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const recipients = ['a@example.test', 'b@example.test'];
  Object.assign(process.env, {
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: String(server.address().port),
    SMTP_SECURE: 'false',
    SMTP_USER: '',
    SMTP_PASSWORD: '',
    LEADS_FROM: 'site@example.test',
    LEADS_TO: recipients.join(', '),
    NEXT_PUBLIC_LEADS_ENABLED: '1',
    NEXT_PUBLIC_LEADS_CONSENT_VERSION: 'v1',
  });
  const lead = {
    form_id: 'hero',
    path: '/',
    block: 'Первый экран',
    cta: 'Получить консультацию',
    contact_type: 'email',
    contact: 'lead@example.test',
    consent: true,
    consent_version: 'v1',
    website: '',
  };
  const send = async (key, changes = {}) =>
    (
      await POST(
        new Request('http://localhost/api/leads/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
          body: JSON.stringify({ ...lead, ...changes }),
        }),
      )
    ).status;
  process.env.NEXT_PUBLIC_LEADS_ENABLED = '0';
  assert.equal(await send(crypto.randomUUID()), 503);
  assert.equal(messages.length, 0);
  delete process.env.NEXT_PUBLIC_LEADS_ENABLED;
  assert.equal(OPTIONS().headers.get('X-Consent-Version'), 'v1');
  const key = crypto.randomUUID();
  for (const invalid of [
    { consent: false },
    { consent_version: 'old' },
    { website: 'bot' },
    { details: 'x'.repeat(6001) },
    { contact_type: 'phone' },
    { form_id: 'other' },
    { contact: 'bad' },
  ])
    assert.equal(await send(key, invalid), 400);
  assert.deepEqual(await Promise.all([send(key), send(key)]), [202, 202]);
  assert.equal(await send(key), 202);
  assert.equal(await send(key, { form_id: 'final' }), 409);
  assert.deepEqual(messages, [recipients]);
  process.env.NEXT_PUBLIC_LEADS_ENABLED = '1';
  const retry = crypto.randomUUID();
  const changes = {
    form_id: 'calculator',
    details: 'Расчёт\r\n100',
    contact_type: 'phone',
    contact: '+7 (999) 123-45-67',
  };
  rejectSecond = true;
  assert.equal(await send(retry, changes), 502);
  rejectSecond = false;
  assert.equal(await send(retry, changes), 202);
  assert.deepEqual(messages, [recipients, [recipients[0]], [recipients[1]]]);
  assert.equal(await send(crypto.randomUUID(), changes), 202);
  assert.equal(await send(crypto.randomUUID(), changes), 429);
  const many = Array.from({ length: 20 }, (_, i) => `recipient${i}@example.test`);
  for (const list of [[recipients[0]], many]) {
    process.env.LEADS_TO = list.join(', ');
    assert.equal(await send(crypto.randomUUID()), 202);
    assert.deepEqual(messages.at(-1), list);
  }
  for (const invalid of ['', 'a@example.test, A@example.test', [...many, recipients[0]].join(',')]) {
    process.env.LEADS_TO = invalid;
    assert.equal(await send(crypto.randomUUID()), 503);
  }
});
