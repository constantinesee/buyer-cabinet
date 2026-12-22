// Обработка заявки и оплата — два независимых поля состояния.
// Этапы обработки отвечают на вопрос «где моя заявка», оплата — «что с деньгами».
export const STAGES = [
  { id: 'received', label: 'Принята' },
  { id: 'matching', label: 'Подбор товаров' },
  { id: 'approval', label: 'Согласование' },
  { id: 'assembly', label: 'Сборка' },
  { id: 'shipping', label: 'Доставка' },
  { id: 'done', label: 'Получена' },
];

export const PAYMENT = {
  none: { label: 'Счёт ещё не выставлен', tone: 'muted' },
  unpaid: { label: 'Не оплачен', tone: 'warn' },
  paid: { label: 'Оплачен', tone: 'ok' },
};

// items: none — цен ещё нет; source — как в учебных данных; excluded — без неподобранной позиции.
export const SCENARIOS = {
  received: {
    demo: 'Принята', stage: 'received', payment: 'none', items: 'none', invoice: false,
    title: 'Заявка принята',
    now: 'Менеджер проверяет список и скоро начнёт подбирать товары у поставщиков.',
    next: 'По мере подбора здесь появятся товары, цены и сроки.',
  },
  matching: {
    demo: 'Подбор', stage: 'matching', payment: 'unpaid', items: 'source', invoice: true,
    title: 'Подбираем товары: готово 9 из 10',
    now: 'По девяти позициям есть товар и цена. Для тройника DN160/110 45° ещё ищем поставщика.',
    next: 'Когда подбор закончится, попросим вас проверить предложение.',
  },
  approval: {
    demo: 'Нужно решение', stage: 'approval', payment: 'unpaid', items: 'source', invoice: true,
    title: 'Проверьте предложение',
    now: 'Тройник DN160/110 45° пока не нашли. Можно оформить заказ без него или продолжить поиск.',
    next: 'После согласования девяти позиций останется оплатить счёт.',
    action: true,
  },
  payment: {
    demo: 'Ждём оплату', stage: 'assembly', payment: 'unpaid', items: 'excluded', invoice: true,
    waiting: true,
    title: 'Заказ согласован, ждём оплату',
    now: 'Скачайте счёт и оплатите его. Сборка начнётся, когда деньги поступят.',
    next: 'Срок отгрузки считаем со дня оплаты: от 2 до 7 рабочих дней в зависимости от товара.',
    pay: true,
  },
  assembly: {
    demo: 'Сборка', stage: 'assembly', payment: 'paid', items: 'excluded', invoice: true,
    title: 'Оплата получена, собираем заказ',
    now: 'Поставщики готовят товары к отгрузке.',
    next: 'Когда заказ уедет со склада, статус сменится на «Доставка».',
  },
  shipping: {
    demo: 'Доставка', stage: 'shipping', payment: 'paid', items: 'excluded', invoice: true,
    title: 'Заказ в пути',
    now: 'Все девять позиций отгружены.',
    next: 'При получении сверьте количество со списком ниже.',
  },
  done: {
    demo: 'Получена', stage: 'done', payment: 'paid', items: 'excluded', invoice: true,
    title: 'Заказ получен',
    now: 'Все девять позиций переданы вам.',
    next: 'Счёт и состав заказа останутся на этой странице.',
  },
};

export const DEFAULT_SCENARIO = 'matching'; // соответствует учебным данным

export function stageState(scenario, index) {
  const current = STAGES.findIndex((s) => s.id === scenario.stage);
  if (index < current || scenario.stage === 'done') return 'passed';
  if (index > current) return 'future';
  return scenario.waiting || scenario.action ? 'waiting' : 'current';
}

// Возвращает позиции в том виде, в котором их видит покупатель в данном состоянии.
export function viewItems(items, mode) {
  return items.map((item) => {
    if (mode === 'none') {
      return { ...item, supplierName: null, supplierSku: null, unitPriceKopecks: null,
        lineTotalKopecks: null, shippingEta: null, view: 'pending' };
    }
    if (item.status === 'matched') return { ...item, view: 'matched' };
    return { ...item, view: mode === 'excluded' ? 'excluded' : 'pending' };
  });
}
