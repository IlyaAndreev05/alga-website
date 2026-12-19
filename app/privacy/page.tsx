import { publicPath } from '@/lib/paths';
const content = {
  title: 'Обработка данных',
  body: 'Расчёт выполняется в браузере. Введённые в форму данные не отправляются менеджеру автоматически. Вы сами выбираете, когда сохранить расчёт или передать его. Не вводите личные данные в описание партии. Выбранный режим гирлянды хранится до закрытия вкладки.',
  external:
    'Если вы откроете личный кабинет, карту или справку торговой площадки, браузер обратится к внешнему сервису. Там действуют правила этого сервиса.',
  home: 'На главную',
};
export default function Privacy() {
  return (
    <article
      className="wrap section"
      style={{ maxWidth: 820, overflowWrap: 'anywhere', display: 'grid', gap: 'var(--s4)' }}
    >
      <h1>{content.title}</h1>
      <p>{content.body}</p>
      <p>{content.external}</p>
      <a href={publicPath('/')} className="btn">
        {content.home}
      </a>
    </article>
  );
}
