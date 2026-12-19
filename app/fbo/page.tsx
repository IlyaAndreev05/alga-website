import Service, { serviceMetadata } from '@/components/Service';
import S17 from '@/sections/S17';

const route = 'fbo';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route}>
      <S17 />
    </Service>
  );
}
