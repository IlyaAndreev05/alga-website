import Service, { serviceMetadata } from '@/components/Service';
import S25 from '@/sections/S25';

const route = 'documents';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route}>
      <S25 />
    </Service>
  );
}
