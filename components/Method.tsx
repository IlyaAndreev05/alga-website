import { SizeGuide } from './SizeGuide';
import { sizes, discounts, storage } from '@/config/fbs';
import { factors } from '@/config/tariffs';
import { Container, Heading, Grid, Card } from './ui/Primitives';
import { LinkButton } from './ui/Action';
import s from './Rates.module.css';

const number = new Intl.NumberFormat('ru-RU');

export function Method() {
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
              {sizes.map((tier) => (
                <tr key={tier.name}>
                  <th scope="row">{tier.name}</th>
                  <td>{number.format(tier.max)}</td>
                  <td>{number.format(tier.price)} ₽</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Свыше {sizes.at(-1)?.max} л цену уточняем отдельно. Приёмка, сборка, маркировка, сканирование
            КИЗ и отгрузка уже включены.
          </p>
          <p>
            Скидка на сборку зависит от числа единиц, отгруженных за неделю.{' '}
            {discounts.map((d) => 'От ' + number.format(d.min) + ' шт. — ' + d.percent + '%').join(', ')}
            . Из подходящих скидок на сборку применяется самая большая.
          </p>
          <p>
            Хранение оплачивается отдельно: {number.format(storage)} ₽ за литр в сутки. Умножьте объём
            одного товара в литрах на средний остаток в штуках, число дней и ставку хранения.
          </p>
          <LinkButton href="/calculator/?scheme=FBS">Рассчитать FBS</LinkButton>
        </Card>
        <Card>
          <Heading level={3}>FBO · Подготовка партии</Heading>
          <p>
            Выберите работы для партии. Умножьте ставку каждой операции на количество в указанной единице
            измерения: например, маркировку товара считают по штукам, а маркировку коробов — по числу
            коробов.
          </p>
          <p>
            Для работ с пометкой «По габариту» дополнительно умножьте стоимость на коэффициент:{' '}
            {Object.entries(factors)
              .map(([name, value]) => name + ' × ' + number.format(value))
              .join(', ')}
            .
          </p>
          <SizeGuide />
          <p>
            Проверьте, включены ли материалы в стоимость упаковки. Если для поставки нужны хранение,
            погрузка или доставка, добавьте их отдельными строками.
          </p>
          <LinkButton href="/calculator/?scheme=FBO">Рассчитать FBO</LinkButton>
        </Card>
      </Grid>
    </Container>
  );
}
