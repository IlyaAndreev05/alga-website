import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { ArrowRight, Calculator, Phone, X } from 'lucide-react';
import { Button, IconButton, LinkButton } from '@/components/ui/Action';
import { Card, Grid, Stack, Text } from '@/components/ui/Primitives';
import { MapLinks } from '@/components/MapLinks';

const meta = {
  title: 'Интерфейс/Действия',
  component: Button,
  parameters: {
    docs: {
      description: {
        component:
          'Кнопка выполняет действие на странице. Для переходов и звонков используйте LinkButton с href. Предпочтителен один яркий призыв на группу. Не помещайте кнопку внутрь ссылки. Проверяйте видимость фокуса клавишей Tab; при нажатии кнопка не должна смещаться или менять размер.',
      },
    },
  },
  args: { variant: 'primary', children: 'Рассчитать стоимость', loading: false, disabled: false },
  argTypes: {
    variant: { control: 'select', options: ['primary', 'secondary', 'light', 'outline', 'plain'] },
  },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary' } };
export const Disabled: Story = { args: { disabled: true } };
export const Pending: Story = { args: { loading: true, children: 'Отправляем…' } };
export const TextOnly: Story = { args: { variant: 'plain', children: 'Отменить' } };
export const Backgrounds: Story = {
  render: () => (
    <Grid>
      <Card>
        <Text>На белом фоне</Text>
        <LinkButton variant="primary" href="/calculator">
          <Calculator size="var(--icon-md)" aria-hidden />
          Калькулятор
        </LinkButton>
        <LinkButton href="/prices">
          Все цены <ArrowRight size="var(--icon-md)" aria-hidden />
        </LinkButton>
      </Card>
      <Card style={{ background: 'var(--ink)', color: 'var(--paper)' }}>
        <Text>На тёмном фоне</Text>
        <Button variant="outline">Личный кабинет</Button>
        <MapLinks />
      </Card>
      <Card style={{ background: 'var(--orange)' }}>
        <Text>На оранжевом фоне</Text>
        <Button>
          <Phone size="var(--icon-sm)" aria-hidden />
          Связаться
        </Button>
        <Button variant="light">Подробнее</Button>
      </Card>
      <Stack>
        <Text>На сером фоне</Text>
        <IconButton variant="secondary" aria-label="Закрыть">
          <X size="var(--icon-md)" aria-hidden />
        </IconButton>
        <Text tone="small">
          Кнопке без подписи задавайте aria-label. Не используйте светлый контур на светлом фоне.
        </Text>
      </Stack>
    </Grid>
  ),
};

export const IconSizes: Story = {
  parameters: {
    docs: {
      description: {
        story:
          'Для подписи используйте icon-sm, для действия с текстом icon-md, для отдельной пиктограммы icon-lg. Название действия задаётся кнопке. Декоративные иконки скрыты от скринридера.',
      },
    },
  },
  render: () => (
    <Grid>
      {(['sm', 'md', 'lg'] as const).map((size) => (
        <Card key={size}>
          <Text tone="small">--icon-{size}</Text>
          <div>
            {[ArrowRight, Calculator, Phone, X].map((Icon) => (
              <Icon key={Icon.displayName} size={`var(--icon-${size})`} aria-hidden />
            ))}
          </div>
        </Card>
      ))}
    </Grid>
  ),
};
