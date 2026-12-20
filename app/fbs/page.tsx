import Service, { serviceMetadata } from '@/components/Service';

const route = 'fbs';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route} />
  );
}
