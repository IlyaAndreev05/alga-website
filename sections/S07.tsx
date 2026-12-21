import Link from 'next/link';
import { site } from '@/config/site';

export default function S07() {
  return <section id="s07" className="section comparison-intro">
    <div className="wrap">
      <h2>{site.warehouse}</h2>
      <Link className="btn hot" href="/warehouse-costs">{site.compare}</Link>
    </div>
  </section>;
}
