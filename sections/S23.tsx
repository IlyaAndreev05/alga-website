import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { publicPath } from '@/lib/paths';
import { site } from '@/lib/siteInfo';
import s from './S23.module.css';

const copy = {
  title: 'Ваш склад в вашем телефоне',
  intro: 'Проверяйте остатки в МПФИТ. Выберите артикул и склад, посмотрите, сколько товара свободно, и выгрузите данные в Excel.',
  login: 'Открыть МПФИТ',
  guide: 'Как посмотреть остатки',
  source: 'https://mpfit.ru/help/rabota-sklada/prosmotr-ostatkov/',
  homepage: 'https://mpfit.ru/',
  product: 'МПФИТ',
  caption: 'Остатки на складе',
  image: '/images/mpfit-stock.png',
  alt: 'Окно «Остатки» в МПФИТ с фильтрами и кнопкой «Скачать XLS»',
  zoom: 'Открыть снимок экрана в полном размере',
};

export default function S23() {
  return (
    <section id="s23" className="section" aria-labelledby="stock-heading">
      <div className={`wrap ${s.grid}`}>
        <div className={s.intro}>
          <h2 id="stock-heading">{copy.title}</h2>
          <p>{copy.intro}</p>
          <div className={s.links}>
            <a className="btn" href={site.account}>{copy.login}<ArrowUpRight size={19} aria-hidden /></a>
            <a href={copy.source}>{copy.guide}</a>
          </div>
        </div>
        <figure className={s.screen}>
          <figcaption>
            <span>{copy.caption}</span>
            <a href={copy.homepage}>{copy.product}<ArrowUpRight size={17} aria-hidden /></a>
          </figcaption>
          <a href={publicPath(copy.image)} target="_blank" rel="noopener" aria-label={copy.zoom}>
            <img src={publicPath(copy.image)} alt={copy.alt} loading="lazy" width="1164" height="635" />
            <Maximize2 size={20} aria-hidden />
          </a>
        </figure>
      </div>
    </section>
  );
}
