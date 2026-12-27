'use client';
import { useTariffSettings } from '@/lib/tariffSettings';
import { tiers, formatMoney, formatNumber } from '@/lib/calculation';
import { Container, Heading, Grid, Card } from './ui/Primitives';
import { LinkButton } from './ui/Action';
import s from './Rates.module.css';

export function Method() {
  const tariffs = useTariffSettings();
  const prices = new Map(tariffs.operations.map((op) => [op.id, op.price]));
  return (
    <Container id="method" className={s.prices}>
      <Heading level={2}>Как рассчитывается стоимость</Heading>
      <Grid>
        <Card>
          <Heading level={3}>FBS · Отгрузка заказов</Heading>
          <p>
            Умножьте длину, ширину и высоту одной упаковки в сантиметрах. Разделите на 1 000, чтобы
            получить литры. Выберите первую строку, в которую попадает товар.
          </p>
          <table className={s.table}>
            <thead>
              <tr>
                <th>Размер</th>
                <th>До, л включительно</th>
                <th>За штуку</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map((tier) => (
                <tr key={tier.id}>
                  <th scope="row">{tier.name}</th>
                  <td>{formatNumber(tier.max)}</td>
                  <td>{formatMoney(prices.get(tier.id) ?? tier.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Свыше 100 л цену уточняем отдельно. Приёмка, сборка, маркировка, сканирование КИЗ и отгрузка
            уже включены.
          </p>
          <p>
            Скидка на сборку по объёму зависит от отгрузок за неделю.{' '}
            {tariffs.discounts
              .map((d) => 'От ' + formatNumber(d.min) + ' шт. — ' + d.percent + '%')
              .join(', ')}
            . Применяется одна ступень ко всем отгрузкам за месяц.
          </p>
          <p>
            Другой вариант FBS — по сумме трёх сторон упаковки и весу. Берём первую ставку, для которой
            соблюдены оба ограничения. Два способа сборки не складываются.
          </p>
          <p>
            Хранение стоит 0,06 ₽ за литр или 60 ₽ за м³ в сутки. Умножаем средний объём на число суток.
          </p>
          <p>
            Пример за месяц. 10 000 товаров по 1 л при 2 300 отгрузках в неделю стоят 285 000 ₽ со
            скидкой. Хранение 5 000 л за 30 дней, разгрузка 5 паллет и 2 000 средних пакетов ZIP
            добавляют 39 250 ₽. Всего 324 250 ₽, или 32,43 ₽ за штуку.
          </p>
          <LinkButton href="/calculator/?scheme=FBS">Рассчитать FBS</LinkButton>
        </Card>
        <Card>
          <Heading level={3}>FBO · Подготовка партии</Heading>
          <p>
            Стоимость строки равна количеству × ставке × коэффициенту с учётом скидки. Выберите габарит
            складской работы.{' '}
            {tariffs.factors.map((f) => f.name + ' × ' + formatNumber(f.value)).join(', ')}. По умолчанию
            выбран средний.
          </p>
          <p>
            Если в договоре есть скидка 5% на складские работы, включите её отдельно. Она не
            распространяется на перевозки и тарифы за литр или по объёму FBS.
          </p>
          <p>
            Для кросс-докинга добавьте погрузку и разгрузку. Для комплектов из 5 или 10 товаров и рейсов
            на 6 паллет согласуйте ставку, поскольку диапазоны пересекаются. Размер пакета выбирают по
            сумме сторон и весу.
          </p>
          <p>
            Например, приёмка 100 штук по 5 ₽, маркировка 100 штук по 4 ₽ и разгрузка 2 м³ по 400 ₽ стоят
            1 700 ₽.
          </p>
          <p>
            Если для услуги нет подтверждённой ставки, в смете появится сумма известных работ. Полный
            итог нужно уточнить у менеджера.
          </p>
          <LinkButton href="/calculator/?scheme=FBO">Рассчитать FBO</LinkButton>
        </Card>
      </Grid>
    </Container>
  );
}
