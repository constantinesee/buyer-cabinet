// Приём заявки. LEAD_WEBHOOK – адрес CRM, почтового сервиса или Telegram-моста. Пока он не задан, работает демо-режим.
const need = ['name', 'contact', 'company', 'role', 'city', 'goal'];
const hits = new Map(); // простой ограничитель в памяти одного экземпляра
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Только POST' });
  const b = req.body && typeof req.body === 'object' ? req.body : {};
  // боту отвечаем «принято», чтобы он не подбирал обход
  if (b.website || !(b.elapsed > 3000)) return res.status(200).json({ ok: true, demo: !process.env.LEAD_WEBHOOK });
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0], now = Date.now();
  const recent = (hits.get(ip) || []).filter(t => now - t < 600000);
  if (recent.length >= 5) return res.status(429).json({ error: 'Слишком много заявок подряд. Попробуйте через десять минут.' });
  hits.set(ip, [...recent, now]);
  const lead = {};
  for (const k of need) {
    const v = typeof b[k] === 'string' ? b[k].trim().slice(0, 1200) : '';
    if (v.length < 2) return res.status(400).json({ error: 'Заполните все поля заявки.' });
    lead[k] = v;
  }
  if (b.consent !== true) return res.status(400).json({ error: 'Нужно согласие на обработку данных.' });
  lead.utm = Object.fromEntries(Object.entries(b.utm && typeof b.utm === 'object' ? b.utm : {}).slice(0, 12).map(([k, v]) => [k.slice(0, 40), String(v).slice(0, 200)]));
  lead.date = new Date().toISOString();
  if (!process.env.LEAD_WEBHOOK) return res.status(200).json({ ok: true, demo: true });
  try {
    const r = await fetch(process.env.LEAD_WEBHOOK, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(lead), signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error('webhook ' + r.status);
    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error('lead', e.message);
    return res.status(502).json({ error: 'Заявка не ушла. Нажмите кнопку ещё раз через минуту.' });
  }
}
