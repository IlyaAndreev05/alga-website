import Service, { serviceMetadata } from '@/components/Service';
import S23 from '@/sections/S23';

const route = 'fbs';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route}>
      <S23 />
    </Service>
  );
}
