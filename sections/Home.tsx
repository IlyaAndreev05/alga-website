import { ArrowDownRight, ArrowRight, ArrowUpRight, Boxes, Box, Check, Mail, PackageCheck, Phone, Play as PlayIcon, Plus, ScanLine, Truck, Warehouse as WarehouseIcon } from 'lucide-react';
import { site } from '@/lib/siteInfo';
import { publicPath } from '@/lib/paths';
import { benefits, home, homeFeatures } from '@/config/home';
import { leadsEnabled } from '@/config/forms';
import { LeadForm } from '@/components/LeadForm';
import { Flow } from './HomeFlow';
import s from './Home.module.css';

const { hero, services, actions, scenarios, estimate, wms, storage, faq, contact } = home;
const icons = [Truck, PackageCheck, WarehouseIcon, Box];

function Calculate() {
  return <a className="btn" href={publicPath(actions.calculator)} data-cta="calculate">
    {actions.estimate} <ArrowUpRight size={22} aria-hidden />
  </a>;
}

export function Hero() {
  return <section id="s01" className={s.hero}>
    <div className={s.scene}>
      <img fetchPriority="high" src={publicPath(hero.photo)} alt={hero.alt} />
    </div>
    <div className={`wrap ${s.cover}`}>
      <div className={s.copy}>
        <h1>{hero.lines.map(line => <span key={line}>{line}</span>)}</h1>
        <p>{hero.intro}</p>
        <div className={s.actions}>
          <Calculate />
          <a data-cta="contact" href="#contact">{actions.call}<ArrowDownRight aria-hidden size={19}/></a>
        </div>
      </div>
      <a className={s.ticket} href="#s22" data-cta="details">
        <span><PlayIcon size={20} fill="currentColor" aria-hidden/></span>
        <div><small>{hero.city}</small>{hero.overview}</div>
        <i aria-hidden />
      </a>
    </div>
    <div className={s.summary}>{hero.summary}</div>
    <div className={`wrap ${s.figures}`}>
      {hero.figures.map(([value, description]) => <div key={value}><strong>{value}</strong><p>{description}</p></div>)}
    </div>
  </section>;
}

export function Services() {
  return <section className="section wrap" id="s02">
    <h2>{services.title}</h2>
    <div className={s.cards}>
      {services.items.map(([id, title, intro, path], index) => {
        const Icon = icons[index];
        return <a key={id} href={publicPath(path)} data-service={id} data-cta="details">
          <div><Icon aria-hidden strokeWidth={1.6} size={38} /><ArrowUpRight aria-hidden /></div>
          <h3>{title}</h3><p>{intro}</p>
        </a>;
      })}
    </div>
  </section>;
}

export function Integration() {
  return <section id="wms" className={`section ${s.dark}`}>
    <div className={`wrap ${s.columns}`}>
      <div className={s.body}>
        <h2>{wms.title}</h2>
        <p>{wms.intro}</p>
        <ul>{wms.points.map(point => <li key={point}><Check aria-hidden size={20}/>{point}</li>)}</ul>
        <a data-cta="details" data-service="wms" className={s.link} href={publicPath(wms.article)}>{wms.link} <ArrowRight aria-hidden size={20}/></a>
      </div>
      <Flow title={wms.map} brand={site.brand} destinations={wms.destinations} pause={wms.pause} play={wms.play}/>
    </div>
  </section>;
}

export function Pricing() {
  return <section id="s08" className={s.band}>
    <div className={`section wrap ${s.columns}`}>
      <h2>{estimate.title}</h2>
      <div className={s.body}>
        <p>{estimate.intro}</p>
        <div className={s.actions}><Calculate />
          <a data-cta="prices" href={publicPath(actions.prices)}>{actions.pricesLabel} <ArrowRight aria-hidden size={19}/></a>
        </div>
      </div>
    </div>
  </section>;
}

export function Warehouse() {
  return <section id="s22" className={`section wrap ${s.columns}`}>
    <figure>
      <video data-warehouse controls playsInline preload="none" aria-label={storage.caption}
        src={publicPath(storage.media)} poster={publicPath(storage.poster)} className={s.video} />
      <figcaption className={s.caption}>{storage.caption}</figcaption>
    </figure>
    <div className={s.body}>
      <h2>{storage.title}</h2>
      <p>{storage.intro}</p>
      <p>{storage.detail}</p>
      <a className={s.link} data-cta="contact" href={site.phoneHref}><Phone aria-hidden size={19}/> {site.phone}</a>
    </div>
  </section>;
}

function Rows({ items }: { items: readonly (readonly [string, string])[] }) {
  return <div className={s.list}>{items.map(([question, answer]) => <details key={question}>
    <summary>{question}<Plus aria-hidden size={24}/></summary><p>{answer}</p>
  </details>)}</div>;
}

export function Scenarios() {
  return <section id="s09" className={s.white}>
    <div className={`section wrap ${s.columns}`}>
      <div className={s.body}><ScanLine size={42} aria-hidden/><h2>{scenarios.title}</h2><p>{scenarios.intro}</p></div>
      <Rows items={scenarios.options} />
    </div>
  </section>;
}

export function Questions() {
  return <section id="faq" className={`section wrap ${s.columns}`}>
    <h2>{faq.title}</h2><Rows items={faq.options}/>
  </section>;
}

export function Contact() {
  return <section id="contact" className={s.band}>
    <div className={`section wrap ${s.columns}`}>
      <div className={s.body}>
        <h2>{contact.title}</h2><p>{contact.intro}</p>
        <a className={s.link} href={publicPath(actions.contact)} data-cta="contact">{actions.contactLabel} <ArrowUpRight aria-hidden/></a>
      </div>
      {leadsEnabled ? <LeadForm formId="bottom" /> : <div className={s.address}>
        <p>{site.contact} · {site.hours}</p>
        <a href={site.phoneHref}><Phone aria-hidden /> {site.phone}</a>
        <a href={site.emailHref}><Mail aria-hidden/> {site.email}</a>
      </div>}
    </div>
  </section>;
}

export function Extras() {
  if (!homeFeatures.referral && !homeFeatures.loyalty) return null;
  return <section className="section wrap" id="benefits">
    <div className={s.body}>
      <Boxes size={36} aria-hidden/><h2>{benefits.title}</h2>
      {homeFeatures.referral && <><h3>{benefits.referral}</h3><p>{benefits.referralDetail}</p>
        <a href={site.phoneHref} className={s.link}>{site.phone}</a></>}
      {homeFeatures.loyalty && <><h3>{benefits.loyalty}</h3><Rows items={benefits.levels}/></>}
    </div>
  </section>;
}

export async function Play() {
  if (!homeFeatures.game) return null;
  const { PalletGame } = await import('./HomeGame');
  return <PalletGame />;
}
