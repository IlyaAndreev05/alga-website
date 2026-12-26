import { tariffs } from '@/config/tariffs';
import { formatMoney, formatNumber } from '@/lib/calculation';
import { Container, Heading, Grid, Card } from './ui/Primitives';
import { LinkButton } from './ui/Action';
import s from './Rates.module.css';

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
              {tariffs.tiers.map((tier) => (
                <tr key={tier.id}>
                  <th scope="row">{tier.id}</th>
                  <td>{formatNumber(tier.max)}</td>
                  <td>{formatMoney(tier.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            Свыше 100 л цену уточняем отдельно. Приёмка, сборка, маркировка, сканирование КИЗ и отгрузка
            уже включены.
          </p>
          <p>
            Обработка партии считается по количеству товаров в ней. Недельный объём показан для справки.
            Скидки согласуются отдельно и не уменьшают итог автоматически.
          </p>
          <p>
            Хранение стоит {tariffs.storage === null ? 'по запросу' : formatMoney(tariffs.storage)} за
            литр в сутки. Умножаем литры одной упаковки на средний остаток и число суток.
          </p>
          <p>
            Например, обработка 100 штук по 1 л стоит 3 000 ₽. Хранение 100 штук двое суток добавит 12 ₽.
            Итого 3 012 ₽.
          </p>
          <LinkButton href="/calculator/?scheme=FBS">Рассчитать FBS</LinkButton>
        </Card>
        <Card>
          <Heading level={3}>FBO · Подготовка партии</Heading>
          <p>
            Укажите общий объём груза в м³ и количество товаров. Для каждой работы выберите её объём в
            единицах прайса. Погрузка и доставка добавляются только по выбору.
          </p>
          <p>
            Стоимость каждой работы равна её объёму, умноженному на ставку. Общий объём партии помогает
            оценить размер одной единицы и не добавляет услуги автоматически.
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
