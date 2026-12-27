import Service, { serviceMetadata } from '@/components/Service';
import S16 from '@/sections/S16';

const route = 'packing';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route}>
      <S16 />
    </Service>
  );
}
