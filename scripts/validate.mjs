import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { site, shell, nav, legalLinks, siteURL, indexable, operator } from '../config/site.ts';
import { homeOrder, home } from '../config/home.ts';
import { consent, goals } from '../config/analytics.ts';
import { leadsApi, leadsEnabled } from '../config/forms.ts';
import { catalog, tiers, storageRate } from '../config/prices.ts';

const sections = 's01 s02 wms s08 s07 s22 s09 benefits game faq contact'.split(' ');
assert.deepEqual([...homeOrder].sort(), sections.sort(), 'Проверьте порядок и повторы секций');
for (const v of [site.brand, site.contact, site.address, site.hours, shell.calc, home.hero.intro]) assert(v?.trim());
assert(/^tel:\+7\d{10}$/.test(site.phoneHref) && /^\S+@\S+\.\S+$/.test(site.email));
for (const href of [site.gis, site.yandex, site.account]) assert.equal(new URL(href).protocol, 'https:');
assert(existsSync('public' + home.hero.photo));
for (const [label, href] of [...nav, ...shell.serviceLinks, ...shell.companyLinks, ...legalLinks.map(l=>[l.text,l.path])]) {
  assert(label.trim() && (href.startsWith('/#') ? homeOrder.includes(href.slice(2)) : existsSync('app'+href+'/page.tsx')), href);
}
assert.equal(new Set(goals).size, goals.length);
assert.equal(new Set(catalog.map(r=>r[0])).size, catalog.length);
for (const [id, group, title, unit, price, factor] of catalog)
  assert(group && title && unit && Number.isFinite(price) && price>0 && (factor===null || factor>0), String(id));
assert(storageRate>0 && tiers.every((t,i)=>t.price>0 && t.max>(tiers[i-1]?.max||0)));
if (process.env.NEXT_PUBLIC_INDEXABLE==='1') assert(indexable, 'Не подтверждён основной HTTPS-домен');
if (leadsApi) assert(leadsEnabled && operator.confirmed, 'Проверьте оператора, API и согласие');
if (consent.host || consent.webvisor) assert(operator.confirmed && consent.host===new URL(siteURL).hostname && consent.webvisor, 'Проверьте домен, оператора и маскирование');
console.log('Проверены контакты, навигация, тарифы, порядок и настройки публикации');
