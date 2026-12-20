import Service, { serviceMetadata } from '@/components/Service';

const route = 'documents';
export const metadata = serviceMetadata(route);

export default function Page() {
  return (
    <Service route={route} />
  );
}
