import { copy } from '@/config/content/S16';
import Direct from '@/components/Direct';
import PackingTape from './PackingTape';

export default function S16() {
  return <section id="s16" className="section contact-panel">
    <div className="wrap">
      <div><h2>{copy.title}</h2><p>{copy.intro}</p><Direct /></div>
      <PackingTape />
    </div>
  </section>;
}
