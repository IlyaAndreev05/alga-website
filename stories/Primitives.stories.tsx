import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useId, useState } from 'react';
import {
  Accordion,
  Alert,
  Badge,
  Card,
  Container,
  Divider,
  Grid,
  Heading,
  Section,
  Stack,
  Text,
} from '@/components/ui/Primitives';
import { SelectControl } from '@/components/FormField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { calculator } from '@/config/calculator';
import type { Scheme } from '@/lib/calculation';

const meta = {
  title: 'Интерфейс/Структура и состояния',
  parameters: {
    docs: {
      description: {
        component:
          'Container ограничивает ширину. Section задаёт вертикальное поле. В Grid карточки перестраиваются по доступной ширине. Для вертикального ритма внутри группы используйте Stack. Не добавляйте повторный Container в уже ограниченную колонку.',
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Typography: Story = {
  render: () => (
    <Stack>
      {([1, 2, 3, 4, 5, 6] as const).map((level) => (
        <Heading level={level} key={level}>
          H{level} · Упаковка товара
        </Heading>
      ))}
      <Divider />
      <Text tone="kicker">Схема работы</Text>
      <Text tone="lead">Подготовка партии к поставке</Text>
      <Text>
        Уровень заголовка определяет структура документа. Не пропускайте уровни ради уменьшения шрифта.
      </Text>
      <Text tone="muted">Дополнительный текст на светлом фоне</Text>
      <Text tone="small">Стоимость указана за единицу товара.</Text>
    </Stack>
  ),
};
export const Cards: Story = {
  render: () => (
    <Section>
      <Container>
        <Grid>
          {Object.entries(calculator.schemes).map(([key, option]) => (
            <Card key={key}>
              <Badge>{option.name}</Badge>
              <Heading level={3}>{option.description}</Heading>
              <Divider />
              <Accordion title="Как рассчитать стоимость?">
                <Text>{option.hint}</Text>
              </Accordion>
            </Card>
          ))}
        </Grid>
      </Container>
    </Section>
  ),
};
export const Feedback: Story = {
  render: () => (
    <Card>
      <Alert>Смета предварительная. Проверьте объём поставки.</Alert>
      <Alert tone="error">Укажите количество товара больше нуля.</Alert>
      <Alert tone="success">Заявка отправлена.</Alert>
    </Card>
  ),
};
function SchemeExample({ disabled = false }: { disabled?: boolean }) {
  const id = useId();
  const [value, setValue] = useState<Scheme>('FBO');
  return (
    <Stack>
      <SegmentedControl<Scheme>
        name={id}
        label={calculator.steps.scheme}
        value={value}
        onChange={setValue}
        options={[
          { value: 'FBO', label: 'FBO' },
          { value: 'FBS', label: 'FBS', disabled },
        ]}
      />
      <Text aria-live="polite">{calculator.schemes[value].description}</Text>
    </Stack>
  );
}
export const SchemeSelector: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Переключайте схему стрелками. У каждой группы должно быть уникальное имя. Оба варианта имеют видимую подпись.',
      },
    },
  },
  render: () => <SchemeExample />,
};
export const DisabledOption: Story = { render: () => <SchemeExample disabled /> };

export const SelectField: Story = {
  render: () => (
    <Stack>
      <label htmlFor="scheme-select">Схема работы</label>
      <SelectControl id="scheme-select" defaultValue="FBO">
        <option value="FBO">FBO</option>
        <option value="FBS">FBS</option>
      </SelectControl>
    </Stack>
  ),
};
