import Service, { serviceMetadata } from '@/components/Service';
import S24 from '@/sections/S24';

const route = 'storage';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route}>
      <S24 />
    </Service>
  );
}
