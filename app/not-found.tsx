import Link from 'next/link';
import { missing, serviceUI, priceUI } from '@/config/content';

export const metadata = { title: missing.title, robots: { index: false, follow: false } };

export default function NotFound() {
  return <section className="wrap section">
    <p className="kicker">404</p>
    <h1>{missing.title}</h1>
    <p className="section">{missing.body}</p>
    <Link className="btn hot" href="/calculator/" data-cta="calculate">{priceUI.calc}</Link>{' '}
    <Link className="btn" href="/">{serviceUI.back}</Link>
  </section>;
}
