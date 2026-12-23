// Telegram-бот: имейл из сообщения попадает на лист «Задача 2» этой таблицы.
// Токен не хранится в коде: его спрашивает меню «Бот» → «Подключить».
const SHEET = 'Задача 2';
const WEBAPP_URL = 'ВСТАВИТЬ_URL';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Бот').addItem('Подключить', 'connectBot').addItem('Проверить', 'checkBot').addToUi();
}

function connectBot() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Токен бота', 'Вставьте токен, который прислал @BotFather', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const p = PropertiesService.getScriptProperties();
  const key = Utilities.getUuid();
  p.setProperties({ TOKEN: r.getResponseText().trim(), KEY: key, SHEET_ID: SpreadsheetApp.getActive().getId() });
  const me = tg('getMe', {});
  if (!me.ok) return ui.alert('Токен не подошёл: ' + me.description);
  const res = tg('setWebhook', { url: WEBAPP_URL + '?k=' + key, allowed_updates: ['message'], drop_pending_updates: true });
  ui.alert(res.ok ? 'Готово. Бот @' + me.result.username + ' подключён.' : 'Ошибка: ' + res.description);
}

function checkBot() {
  const i = tg('getWebhookInfo', {}).result || {};
  SpreadsheetApp.getUi().alert(i.url ? 'Бот подключён. Последняя ошибка: ' + (i.last_error_message || 'нет') : 'Бот не подключён');
}

function doPost(e) {
  try {
    const p = PropertiesService.getScriptProperties();
    if (e.parameter.k && e.parameter.k === p.getProperty('KEY')) handle(JSON.parse(e.postData.contents), p);
  } catch (err) {
    console.error(err);
  }
  // HtmlService отвечает кодом 200, а ContentService отдаёт редирект, который Telegram считает ошибкой
  return HtmlService.createHtmlOutput('ok');
}

function handle(update, p) {
  const m = update.message;
  if (!m) return;
  const cache = CacheService.getScriptCache();
  if (cache.get('u' + update.update_id)) return; // повторная доставка
  const say = text => tg('sendMessage', { chat_id: m.chat.id, text });
  const found = (m.text || m.caption || '').match(/[a-z0-9][a-z0-9._%+-]*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}/gi);
  if (!found) {
    say(/^\/start/.test(m.text || '') ? 'Привет! Отправьте имейл, и я запишу его в Google Таблицу. Таблица открыта всем по ссылке.' : 'Не вижу имейла. Пришлите адрес в формате name@example.com');
  } else {
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const sh = SpreadsheetApp.openById(p.getProperty('SHEET_ID')).getSheetByName(SHEET);
      const last = sh.getLastRow();
      const known = new Set(last > 1 ? sh.getRange(2, 1, last - 1).getDisplayValues().map(r => r[0].toLowerCase()) : []);
      const fresh = [...new Set(found.map(x => x.toLowerCase()))].filter(x => !known.has(x));
      if (fresh.length) {
        const now = Utilities.formatDate(new Date(), 'Europe/Moscow', 'dd.MM.yyyy HH:mm:ss');
        sh.getRange(last + 1, 1, fresh.length, 2).setNumberFormat('@').setValues(fresh.map(x => [x, now]));
        SpreadsheetApp.flush();
        say('Записал в таблицу: ' + fresh.join(', '));
      } else say('Этот имейл уже есть в таблице.');
    } finally {
      lock.releaseLock();
    }
  }
  cache.put('u' + update.update_id, '1', 21600);
}

function tg(method, data) {
  const token = PropertiesService.getScriptProperties().getProperty('TOKEN');
  const r = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method, {
    method: 'post', contentType: 'application/json', payload: JSON.stringify(data), muteHttpExceptions: true });
  return JSON.parse(r.getContentText());
}
