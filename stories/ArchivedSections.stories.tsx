import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import LeadDialog from '@/components/LeadDialog';
import SellerSituations from '@/sections/S06';
import Acceptance from '@/sections/S13';
import PackagingExamples from '@/sections/S14';
import BoxLayers from '@/sections/S15';
import FbsOrder from '@/sections/S18';
import WarehouseTour from '@/sections/S24';

const meta = {
  title: 'Сайт/Архив секций',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Ранее созданные секции с оригинальными иллюстрациями и интерактивом. Они сохранены для редактора и не входят в публичные маршруты. Тексты и условия нужно повторно согласовать перед публикацией.',
      },
    },
  },
  decorators: [
    (Story) => (
      <>
        <LeadDialog />
        <Story />
      </>
    ),
  ],
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Situations: Story = { name: 'Ситуации продавцов', render: () => <SellerSituations /> };
export const CheckIn: Story = { name: 'Приёмка партии', render: () => <Acceptance /> };
export const Packing: Story = { name: 'Виды упаковки', render: () => <PackagingExamples /> };
export const Layers: Story = { name: 'Слои упаковки', render: () => <BoxLayers /> };
export const Order: Story = { name: 'Этапы заказа FBS', render: () => <FbsOrder /> };
export const Tour: Story = { name: 'Маршрут по складу', render: () => <WarehouseTour /> };
