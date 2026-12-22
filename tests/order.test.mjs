import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { pricedTotal, plural } from '../js/format.js';
import { SCENARIOS, STAGES, PAYMENT, viewItems, stageState } from '../js/status.js';

const root = new URL('../', import.meta.url);
const order = JSON.parse(await readFile(new URL('data/order.json', root)));

test('цена × количество равно сумме строки', () => {
  for (const i of order.items.filter((x) => x.status === 'matched')) {
    assert.equal(i.unitPriceKopecks * i.quantity, i.lineTotalKopecks);
  }
});
test('итог по оценённым позициям — 131 786 ₽', () => {
  assert.equal(pricedTotal(order.items), 13178600);
  assert.equal(order.totalKopecks, 13178600);
});
test('10 позиций, 9 подобрано, у десятой нет цены, а не ноль', () => {
  assert.equal(order.items.length, 10);
  const pending = order.items.filter((i) => i.status === 'pending');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].lineTotalKopecks, null);
});
test('состояния ссылаются на существующие этапы и статусы оплаты', () => {
  for (const s of Object.values(SCENARIOS)) {
    assert.ok(STAGES.some((x) => x.id === s.stage));
    assert.ok(PAYMENT[s.payment]);
  }
});
test('до подбора покупатель не видит цен, после согласования сумма не меняется', () => {
  assert.equal(pricedTotal(viewItems(order.items, 'none')), 0);
  assert.equal(pricedTotal(viewItems(order.items, 'excluded')), 13178600);
});
test('ожидание оплаты не отмечает сборку пройденной', () => {
  assert.equal(stageState(SCENARIOS.payment, 3), 'waiting');
});
test('файл счёта на месте', () => access(new URL(order.invoice.url, root)));
test('склонения', () => {
  assert.deepEqual([1, 3, 9, 11, 21].map((n) => plural(n, 'а', 'б', 'в')), ['а', 'б', 'в', 'в', 'а']);
});
