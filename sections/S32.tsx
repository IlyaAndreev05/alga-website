import { copy } from '@/config/content/S32';
import Direct from '@/components/Direct';
import { publicPath } from '@/lib/paths';
import { site } from '@/config/site';

export default function S32() {
  return <section id="s32" className="section contact-panel">
    <div className="wrap">
      <div><h2>{copy.title}</h2><p>{copy.intro}</p><Direct /></div>
      <img src={publicPath(site.teamPhoto)} loading="lazy" alt={site.founders} />
    </div>
  </section>;
}
