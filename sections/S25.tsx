import { Heading } from '@/components/ui/Primitives';
import { ContactButton } from '@/components/ContactButton';
import { content } from '@/config/content/S25';

import { Download } from 'lucide-react';
import { publicPath } from '@/lib/paths';
import s from './S25.module.css';

export default function S25() {
  return (
    <section id="s25" className={s.section} aria-labelledby="contract-title">
      <article className={s.stack}>
        <div className={s.sheet}>
          <div className={s.header}>
            <span>{content.code}</span>
            <span aria-hidden>·</span>
            <span>{content.category}</span>
            <span className={s.barcode} aria-hidden />
          </div>
          <Heading level={2} id="contract-title">
            {content.title}
          </Heading>
          <p>{content.intro}</p>
          <div className={s.actions}>
            <ContactButton variant="primary" className={s.contract}>
              {content.primary}
            </ContactButton>
            <a className={s.link} href={publicPath(content.sample)} download>
              <Download size="var(--icon-sm)" aria-hidden />
              {content.secondary}
            </a>
          </div>
        </div>
      </article>
    </section>
  );
}
