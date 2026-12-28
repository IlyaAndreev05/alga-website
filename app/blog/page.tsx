import { Container, Heading } from '@/components/ui/Primitives';
import { BlogPhoto } from '@/components/BlogPhoto';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { copy, posts } from './posts';
import s from './blog.module.css';
import { pageMetadata } from '@/config/search';

export const metadata = pageMetadata('/blog/', copy.title, copy.description);
export default function Blog() {
  return (
    <Container className={s.page}>
      <Heading level={1}>{copy.title}</Heading>
      {posts.map((post, i) => (
        <Link key={post.slug} href={'/blog/' + post.slug} className={i === 0 ? s.hero : s.row}>
          <BlogPhoto photo={post.photo} hero={i === 0} />
          <div>
            <span className="kicker">{post.tag}</span>
            <Heading level={2} className={i ? 'lead' : ''}>
              {post.title}
            </Heading>
            <p>{post.lead}</p>
            {!i && (
              <span className="btn">
                {copy.read}
                <ArrowUpRight size="var(--icon-lg)" aria-hidden />
              </span>
            )}
          </div>
          {!!i && <ArrowUpRight size="var(--icon-lg)" aria-hidden />}
        </Link>
      ))}
    </Container>
  );
}
