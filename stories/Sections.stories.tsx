import SellerSituations from '@/sections/S06';
import ReceivingDiscrepancies from '@/sections/S13';
import PackagingExamples from '@/sections/S14';
import PackagingLayers from '@/sections/S15';
import FbsOrderFlow from '@/sections/S18';
import WarehouseTour from '@/sections/S24';
import Issues from '@/sections/S11';
import Warehouse, { WarehouseFilms } from '@/sections/S21';
import Stock from '@/sections/S23';
import Bulk, { LoyaltyOffer, PartnersOffer } from '@/sections/S20';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useState } from 'react';
import { Header, Footer } from '@/components/Shell';
import { Button } from '@/components/ui/Action';
import { Stack } from '@/components/ui/Primitives';
import { main } from '@/config/content/S01';
import { TypeWaves } from '@/sections/TypeWaves';
import { Calculator, WarehouseCalculator } from '@/sections/S08';
import ServiceCards from '@/sections/S02';
import Conveyor from '@/sections/S09';
import Timeline from '@/sections/S10';
import RouteGraph from '@/sections/S17Home';
import Video from '@/sections/S22';
import Faq from '@/sections/S30';
import ContactPanel from '@/sections/S32';
import Rates from '@/components/Rates';
import LeadDialog from '@/components/LeadDialog';

const meta = {
  title: 'Сайт/Составные блоки',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Настоящие блоки сайта. Проверьте на узком экране меню, навигацию по этапам, управление анимацией и итоговую стоимость. При системном ограничении движения декоративная анимация останавливается.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Navigation: Story = {
  render: () => (
    <>
      <Header />
      <ContactPanel />
      <Footer />
    </>
  ),
};
export const Services: Story = { render: () => <ServiceCards /> };
export const Prices: Story = { render: () => <Rates /> };
export const Estimate: Story = { render: () => <Calculator standalone /> };
export const EstimateAndContract: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Версия главной страницы. Выберите услугу, проверьте стоимость и сохраните смету. Кнопка «Обсудить смету» открывает форму с деталями расчёта.',
      },
    },
  },
  render: () => <Calculator initialScheme="FBS" />,
};
export const Compare: Story = { render: () => <WarehouseCalculator /> };
export const Gallery: Story = { render: () => <Timeline /> };
export const Cases: Story = { render: () => <Conveyor /> };
export const Logistics: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Единый запас АЛГА и четыре направления отгрузки. Проверьте центрирование и движение машин на мобильной ширине.',
      },
    },
  },
  render: () => <RouteGraph />,
};
export const VideoPlayer: Story = { render: () => <Video /> };
export const Questions: Story = {
  render: () => (
    <>
      <LeadDialog />
      <Faq />
    </>
  ),
};
function Backdrop() {
  const [paused, setPaused] = useState(true);
  return (
    <Stack>
      <Button onClick={() => setPaused(!paused)}>{paused ? main.resume : main.pause}</Button>
      <TypeWaves paused={paused} text={main.slogan} />
    </Stack>
  );
}
export const TypographyMotion: Story = {
  render: () => <Backdrop />,
  parameters: {
    docs: {
      description: {
        story:
          'Архивная анимация надписей на холсте. Доступна в каталоге и не загружается на главной странице.',
      },
    },
  },
};
export const WarehouseMedia: Story = { render: () => <Warehouse /> };
export const Inventory: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Ноутбук поворачивается за курсором по всей ширине окна в пределах одного экрана от сцены.',
      },
    },
  },
  render: () => <Stock />,
};
export const Containers: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'На оранжевом фоне используется стандартная тёмная кнопка. Она открывает общий контактный диалог; без JavaScript ссылка ведёт к каналам связи.',
      },
    },
  },
  render: () => (
    <>
      <LeadDialog />
      <Bulk />
    </>
  ),
};
export const LoyaltyLevels: Story = { render: () => <LoyaltyOffer /> };
export const Partnerships: Story = { render: () => <PartnersOffer /> };
export const BlogVideos: Story = { render: () => <WarehouseFilms /> };
export const SellerQuestions: Story = { render: () => <Issues /> };

// Keep alternative screens available for review without changing the published landing page.
export const ArchivedSellerSituations: Story = { render: () => <SellerSituations /> };
export const ArchivedReceivingDiscrepancies: Story = { render: () => <ReceivingDiscrepancies /> };
export const ArchivedPackagingExamples: Story = { render: () => <PackagingExamples /> };
export const ArchivedPackagingLayers: Story = { render: () => <PackagingLayers /> };
export const ArchivedFbsOrderFlow: Story = { render: () => <FbsOrderFlow /> };
export const ArchivedWarehouseTour: Story = { render: () => <WarehouseTour /> };
