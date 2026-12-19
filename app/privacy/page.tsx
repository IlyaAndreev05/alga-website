const content = {
  title: 'Данные в демонстрации',
  body: 'Поля работают в этой вкладке. Для проверки используйте придуманные примеры. Заявки не передаются менеджеру. Аналитика и рекламные рассылки отключены.',
  external:
    'Если вы откроете личный кабинет, карту или справку торговой площадки, браузер обратится к внешнему сервису. Там действуют правила этого сервиса.',
  home: 'На главную',
};
export default function Privacy() {
  return (
    <article className="wrap section" style={{ maxWidth: 820, display: 'grid', gap: 'var(--s4)' }}>
      <h1>{content.title}</h1>
      <p>{content.body}</p>
      <p>{content.external}</p>
      <a href="/" className="btn">
        {content.home}
      </a>
    </article>
  );
}
