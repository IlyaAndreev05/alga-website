import Rates from '@/components/Rates';
import Service, { serviceMetadata } from '@/components/Service';

const route = 'prices';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route}>
      <Rates />
    </Service>
  );
}
