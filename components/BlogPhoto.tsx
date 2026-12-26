import Image from 'next/image';
import { publicPath } from '@/lib/paths';

export function BlogPhoto({ photo, hero = false }: { photo: string; hero?: boolean }) {
  const portrait = photo === 'carry';
  return (
    <Image
      alt=""
      src={publicPath('/images/' + photo + '.webp')}
      width={portrait ? 1122 : 1536}
      height={portrait ? 1402 : 1024}
      sizes={hero ? '(max-width: 53.125rem) 92vw, 42vw' : '(max-width: 53.125rem) 92vw, 19vw'}
      loading={hero ? 'eager' : 'lazy'}
    />
  );
}
