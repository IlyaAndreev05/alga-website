import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { queue, handler, settings } from '../server/index.mjs';
import { forms, initial } from '../config/formsSchema.ts';
const cfg = {
  site: 'example.org',
  version: 'test',
  text: 'Тестовый текст',
  from: 'sender@example.org',
  to: 'team@example.org',
  file: ':memory:',
};
const body = {
  formId: 'bottom',
  data: { ...initial, name: 'Демо', phone: '+7 (000) 000-00-00', service: 'FBS', consent: true },
  path: '/',
  website: '',
  consentVersion: cfg.version,
  consentText: cfg.text,
};

test('Configuration is disabled without SMTP credentials', () => assert.throws(() => settings({})));

test('All forms use one queue, one ID and one mail per key', async () => {
  const mails = [];
  const q = queue(cfg, {
    async sendMail(m) {
      mails.push(m);
      return { accepted: [cfg.to] };
    },
  });
  for (const formId of Object.keys(forms)) {
    const key = randomUUID();
    const data = { ...body.data };
    if (formId === 'calculator') data.estimate = 'Сборка 20 ₽';
    if (formId === 'packing') data.service = 'Упаковка';
    if (formId === 'fbo')
      Object.assign(data, { service: 'FBO', quantity: '500', volume: '2,6', message: 'Маркировка' });
    const input = { ...body, formId, data };
    assert.deepEqual(q.accept(key, input), [202, { accepted: true, fresh: true }]);
    assert.deepEqual(q.accept(key, input), [200, { accepted: true, fresh: false }]);
    assert.equal(q.accept(key, { ...input, data: { ...data, name: 'Правка' } })[0], 409);
    await Promise.all([q.drain(), q.drain()]);
    assert.ok(mails.at(-1).text.includes('/ ' + formId));
    assert.match(mails.at(-1).text, /Демо/);
    assert.equal(mails.at(-1).to, cfg.to);
  }
  assert.equal(mails.length, Object.keys(forms).length);
  assert.equal(q.counts()[0].state, 'smtp_accepted');
  q.close();
});

test('Durable retries, SMTP refusal, uncertain DATA', async (t) => {
  const dir = mkdtempSync(tmpdir() + '/leads-');
  t.after(() => rmSync(dir, { recursive: true }));
  const config = { ...cfg, file: dir + '/data.sqlite' };
  const alerts = [];
  const transport = {
    async sendMail() {
      throw { responseCode: 451 };
    },
  };
  let q = queue(config, transport, (x) => alerts.push(x));
  const key = randomUUID();
  q.accept(key, body);
  await q.drain();
  q.close();
  q = queue(config, transport, (x) => alerts.push(x));
  assert.equal(q.accept(key, body)[1].fresh, false);
  await q.drain();
  assert.deepEqual(alerts, ['retry']);
  transport.sendMail = async () => ({ accepted: [cfg.to] });
  await q.drain(Date.now() + 61000);
  assert.equal(q.counts()[0].state, 'smtp_accepted');
  for (const failure of [{ responseCode: 550 }, { command: 'DATA' }]) {
    transport.sendMail = async () => {
      throw failure;
    };
    q.accept(randomUUID(), body);
    await q.drain();
  }
  assert.deepEqual(alerts, ['retry', 'failed', 'uncertain']);
  q.close();
  assert.throws(() => queue({ ...config, text: 'Новая редакция' }, transport));
});

test('HTTP checks origin, user input, consent, request size, rate and repeat POST', async (t) => {
  const q = queue(cfg, {});
  const server = handler(cfg, q);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => {
    server.close();
    q.close();
  });
  const key = randomUUID();
  const post = async (input, headers = {}) =>
    fetch('http://127.0.0.1:' + server.address().port + '/leads', {
      method: 'POST',
      headers: {
        Origin: 'https://' + cfg.site,
        'Content-Type': 'application/json',
        'X-Real-IP': '127.0.0.1',
        'Idempotency-Key': key,
        ...headers,
      },
      body: JSON.stringify(input),
    });
  assert.equal((await post(body, { Origin: 'https://example.net' })).status, 403);
  assert.equal((await post({ ...body, website: 'bot' })).status, 400);
  assert.equal((await post({ ...body, consentVersion: 'old' })).status, 400);
  assert.equal((await post({ ...body, path: '/?task=demo' })).status, 400);
  assert.equal((await post({ ...body, data: initial })).status, 422);
  assert.deepEqual(await (await post({ ...body, data: initial })).json(), {
    fields: ['name', 'phone', 'service', 'consent'],
  });
  assert.equal((await post({ ...body, data: { ...body.data, consent: false } })).status, 422);
  assert.equal((await post({ ...body, to: 'other@example.org' })).status, 400);
  assert.equal((await post('0'.repeat(70000))).status, 413);
  assert.equal((await post(body)).status, 202);
  assert.equal((await post(body)).status, 200);
  assert.equal((await post(body)).status, 429);
});
