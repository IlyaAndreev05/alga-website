import { homeOrder, type HomeSection } from '@/config/home';
import { Hero, Services, Pricing, Scenarios, Warehouse, Contact, Questions, Extras, Integration, Play } from '@/sections/Home';
import S07 from '@/sections/S07';

const blocks = {
  s01: Hero, s02: Services, wms: Integration, s08: Pricing, s07: () => <S07 linked />,
  s22: Warehouse, s09: Scenarios, benefits: Extras, game: Play, faq: Questions, contact: Contact,
} satisfies Record<HomeSection, React.ComponentType>;

export default function Home() {
  return homeOrder.map(id => {
    const Block = blocks[id];
    return <Block key={id} />;
  });
}
