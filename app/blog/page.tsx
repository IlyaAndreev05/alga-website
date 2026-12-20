import Stories from './Stories';
import { publicPath } from '@/lib/paths';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { copy, posts } from './posts';
import s from './blog.module.css';
export const metadata = { title: copy.title, description: copy.description, alternates:{canonical:"/blog/"} };
export default function Blog() {
  return (
    <div className={`wrap ${s.page}`}>
      <h1>{copy.title}</h1>
      <Stories />
      {posts.map((post, i) => (
        <Link key={post.slug} href={'/blog/' + post.slug} className={i === 0 ? s.hero : s.row}>
          <img src={publicPath('/images/' + post.photo + '.webp')} alt="" loading={i ? 'lazy' : 'eager'} />
          <div>
            <span className="kicker">{post.tag}</span>
            <h2 className={i ? 'lead' : ''}>{post.title}</h2>
            <p>{post.lead}</p>
            {!i && (
              <span className="btn">
                {copy.read}
                <ArrowUpRight aria-hidden />
              </span>
            )}
          </div>
          {!!i && <ArrowUpRight size={32} aria-hidden />}
        </Link>
      ))}
    </div>
  );
}
