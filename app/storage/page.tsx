import Service, { serviceMetadata } from '@/components/Service';

const route = 'storage';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route} />
  );
}
