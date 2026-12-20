import Service, { serviceMetadata } from '@/components/Service';

const route = 'packing';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route} />
  );
}
