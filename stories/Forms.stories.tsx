import { useId, type ComponentProps } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { LeadFields } from '@/components/LeadFields';
import { leadSchema } from '@/lib/forms';
import styles from '@/components/LeadForm.module.css';
import S01 from '@/sections/S01';
import PackagingForm from '@/sections/S16';

type PreviewProps = {
  state: ComponentProps<typeof LeadFields>['request']['state'];
  invalid?: boolean;
};

function FormExample({ state, invalid }: PreviewProps) {
  const prefix = useId();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(leadSchema),
    defaultValues: { contact: '', consent: false },
  });
  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit(() => undefined)}>
      <LeadFields
        request={{ state, prefix, cta: 'Получить консультацию' }}
        consentClass={styles.consent}
        contact={register('contact')}
        consent={register('consent')}
        errors={
          invalid
            ? {
                contact: { type: 'custom', message: 'Укажите корректный телефон или email.' },
                consent: {
                  type: 'custom',
                  message: 'Необходимо согласие на обработку персональных данных.',
                },
              }
            : errors
        }
      />
    </form>
  );
}

const meta = {
  title: 'Формы/Заявка',
  component: FormExample,
  tags: ['autodocs'],
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component:
          'Телефон и email вводятся в одно поле. Маска применяется при потере фокуса. Отправьте пустую форму, чтобы проверить сообщения об ошибках.',
      },
    },
  },
  args: { state: 'idle', invalid: false },
} satisfies Meta<typeof FormExample>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Hero: Story = {
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        story:
          'Алмаз, коробка и склад — одна фотография. На широком экране коробка стоит на столе, в портретном кадре Алмаз держит её в руках. При фокусе в поле контакта или введённом значении Алмаз поднимает большой палец. Очистите поле и переведите фокус: исходная поза должна вернуться без смещения коробки и формы. Проверьте, что ошибки появляются под коробкой.',
      },
    },
  },
  render: () => <S01 />,
};
export const Invalid: Story = { args: { invalid: true } };
export const Pending: Story = { args: { state: 'pending' } };
export const Success: Story = { args: { state: 'success' } };
export const ErrorResponse: Story = { args: { state: 'error' } };
export const Disabled: Story = { args: { state: 'disabled' } };
export const Packaging: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => <PackagingForm />,
};
