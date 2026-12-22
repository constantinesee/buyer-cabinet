// Деньги храним и считаем в копейках (целые числа), в рубли переводим только при показе.
export function money(kopecks) {
  const hasKopecks = kopecks % 100 !== 0;
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency', currency: 'RUB',
    minimumFractionDigits: hasKopecks ? 2 : 0, maximumFractionDigits: 2,
  }).format(kopecks / 100);
}

export function plural(n, one, few, many) {
  const a = n % 10, b = n % 100;
  if (a === 1 && b !== 11) return one;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
  return many;
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

// Сумма только по позициям, у которых есть цена.
export const pricedTotal = (items) =>
  items.reduce((sum, i) => (i.lineTotalKopecks == null ? sum : sum + i.lineTotalKopecks), 0);
