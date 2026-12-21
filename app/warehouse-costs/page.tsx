import { WarehouseCalculator } from '@/sections/S08';
import { calculator } from '@/config/calculator';

export const metadata = {
  title: calculator.warehouse.title,
  description: calculator.warehouse.description,
  alternates: { canonical: '/warehouse-costs' },
};

export default function WarehouseCostsPage() {
  return <WarehouseCalculator />;
}
