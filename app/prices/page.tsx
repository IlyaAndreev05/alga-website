import Service, { serviceMetadata } from '@/components/Service';
import S12 from '@/sections/S12';

const route = 'prices';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route}>
      <S12 />
    </Service>
  );
}
