import { money, plural, esc, pricedTotal } from './format.js';
import { STAGES, PAYMENT, SCENARIOS, DEFAULT_SCENARIO, stageState, viewItems } from './status.js';

const $ = (id) => document.getElementById(id);
const STATE_TEXT = { passed: 'пройдено', current: 'сейчас', waiting: 'ждём вас', future: 'впереди' };
let order;

const currentKey = () => {
  const key = new URLSearchParams(location.search).get('state');
  return Object.hasOwn(SCENARIOS, key) ? key : DEFAULT_SCENARIO;
};

function setScenario(key) {
  const url = new URL(location.href);
  url.searchParams.set('state', key);
  history.pushState(null, '', url);
  render();
}

function renderDemo(active) {
  $('demo').innerHTML = Object.entries(SCENARIOS).map(([key, s]) =>
    `<button type="button" data-state="${key}" aria-pressed="${key === active}">${esc(s.demo)}</button>`).join('');
}

function renderStatus(s) {
  const actions = s.action
    ? `<div class="actions">
         <button class="btn primary" type="button" data-state="payment">Оформить 9 позиций без тройника</button>
         <button class="btn" type="button" data-state="matching">Продолжить поиск</button>
       </div>`
    : s.pay ? '' : `<p class="calm">От вас сейчас ничего не требуется.</p>`;
  $('status').innerHTML = `
    <h1>${esc(s.title)}</h1>
    <p class="lead">${esc(s.now)}</p>
    ${actions}
    <ol class="stages">${STAGES.map((stage, i) => {
      const st = stageState(s, i);
      return `<li class="${st}"${st === 'current' || st === 'waiting' ? ' aria-current="step"' : ''}>
        <b>${esc(stage.label)}</b><span>${STATE_TEXT[st]}</span></li>`;
    }).join('')}</ol>
    <p class="next"><b>Что дальше.</b> ${esc(s.next)}</p>`;
}

function renderMoney(s, items) {
  const priced = items.filter((i) => i.lineTotalKopecks != null).length;
  const pending = items.filter((i) => i.view === 'pending').length;
  const pay = PAYMENT[s.payment];
  let note = 'Суммы появятся после подбора товаров.';
  if (priced && pending) {
    note = `Это сумма за ${priced} ${plural(priced, 'позицию', 'позиции', 'позиций')} с ценой. ` +
      `Ещё ${pending} ${plural(pending, 'позиция', 'позиции', 'позиций')} без цены: если найдём товар, итог вырастет.`;
  } else if (priced) {
    note = `Окончательная сумма за ${priced} ${plural(priced, 'позицию', 'позиции', 'позиций')}.`;
  }
  $('money').innerHTML = `
    <h2>${priced && pending ? 'Предварительный итог' : 'Итог'}</h2>
    <p class="total">${priced ? money(pricedTotal(items)) : 'Пока нет цен'}</p>
    <p class="note">${note}</p>
    <dl class="pay"><dt>Оплата</dt><dd class="tone-${pay.tone}">${esc(pay.label)}</dd></dl>
    ${s.invoice ? `<a class="btn ${s.pay ? 'primary' : ''}" href="${esc(order.invoice.url)}" download="${esc(order.invoice.filename)}">Скачать счёт, PDF</a>
      <p class="fine">Счёт ${esc(order.invoice.number)} на 9 позиций. Учебный, не для оплаты.</p>` : ''}`;
}

function supplierCell(i) {
  if (i.view === 'matched') return `${esc(i.supplierName)}<small>Артикул ${esc(i.supplierSku)}</small>`;
  if (i.view === 'excluded') return '<span class="tag off">Не вошла в заказ</span><small>Поставщика не нашли</small>';
  return '<span class="tag">Подбираем товар</span><small>Цена и срок появятся после подбора</small>';
}

function renderItems(items) {
  const dash = (i) => `<span class="none">${i.view === 'excluded' ? 'не входит' : 'уточняется'}</span>`;
  $('items-count').textContent = `${items.length} ${plural(items.length, 'позиция', 'позиции', 'позиций')} в заявке`;
  $('rows').innerHTML = items.map((i) => `
    <tr class="${i.view}">
      <td class="num">${i.id}</td>
      <td data-label="Вы просили">${esc(i.clientName)}</td>
      <td data-label="Предлагаем">${supplierCell(i)}</td>
      <td class="r" data-label="Количество">${i.quantity} ${esc(i.unit)}</td>
      <td class="r" data-label="Цена">${i.unitPriceKopecks == null ? dash(i) : money(i.unitPriceKopecks)}</td>
      <td class="r sum" data-label="Сумма">${i.lineTotalKopecks == null ? dash(i) : money(i.lineTotalKopecks)}</td>
      <td data-label="Отгрузка">${i.shippingEta ? esc(i.shippingEta.replace(/(\d)-(\d)/, '$1–$2')) : dash(i)}</td>
    </tr>`).join('');
}

function renderPayer() {
  const p = order.payer;
  $('payer').innerHTML = [['Плательщик', p.name], ['ИНН', p.inn], ['КПП', p.kpp], ['Адрес', p.address], ['Почта', p.email]]
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
}

function render() {
  const key = currentKey();
  const s = SCENARIOS[key];
  const items = viewItems(order.items, s.items);
  document.title = `${s.title} · заявка № ${order.number}`;
  $('number').textContent = `Заявка № ${order.number}`;
  renderDemo(key); renderStatus(s); renderMoney(s, items); renderItems(items); renderPayer();
}

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-state]');
  if (!btn) return;
  const fromDemo = $('demo').contains(btn);
  setScenario(btn.dataset.state);
  if (fromDemo) $('demo').querySelector('[aria-pressed="true"]').focus();
  else $('status').focus();
});
addEventListener('popstate', () => order && render());

try {
  const res = await fetch('data/order.json');
  if (!res.ok) throw new Error(res.status);
  order = await res.json();
  render();
  $('page').hidden = false;
} catch {
  $('error').hidden = false;
}
