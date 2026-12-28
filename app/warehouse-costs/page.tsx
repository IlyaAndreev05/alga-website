import { WarehouseCalculator } from '@/sections/S08';
import { calculator } from '@/config/calculator';
import { pageMetadata } from '@/config/search';

export const metadata = pageMetadata(
  '/warehouse-costs/',
  calculator.warehouse.title,
  calculator.warehouse.description,
);

export default function WarehouseCostsPage() {
  return <WarehouseCalculator />;
}
