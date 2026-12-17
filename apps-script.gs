/**
 * Заявки з сайту котеджного містечка в Малютянці
 * → нова рядок у цій таблиці + повідомлення в Telegram.
 *
 * Налаштування: меню «Telegram» у таблиці → «1. Підключити бота».
 * Токен бота зберігається у властивостях скрипта (не в коді і не на сайті).
 */

var SHEET_NAME = 'Заявки';
var HEADERS = ['Дата і час', 'Ім’я', 'Телефон', 'utm_source', 'utm_medium', 'utm_campaign',
               'utm_term', 'utm_content', 'gclid', 'Сторінка', 'Звідки прийшов', 'Telegram'];

/* ---------- Меню в таблиці ---------- */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Telegram')
    .addItem('1. Підключити бота', 'setupBot')
    .addItem('2. Надіслати тестове повідомлення', 'sendTest')
    .addToUi();
}

/* ---------- Прийом заявки з сайту ---------- */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var d = {};
    try { d = JSON.parse(e.postData.contents); } catch (err) { d = (e && e.parameter) || {}; }

    if (d.website) return json_({ ok: true }); // антиспам-поле

    var name = clean_(d.name, 60);
    var phone = String(d.phone || '').replace(/[^\d+]/g, '');
    if (name.length < 2 || !/^\+380[1-9]\d{8}$/.test(phone)) {
      return json_({ ok: false, error: 'invalid' });
    }

    var sh = getSheet_();
    var row = [new Date(), safe_(name), "'" + phone,
      safe_(clean_(d.utm_source)), safe_(clean_(d.utm_medium)), safe_(clean_(d.utm_campaign)),
      safe_(clean_(d.utm_term)), safe_(clean_(d.utm_content)), safe_(clean_(d.gclid)),
      safe_(clean_(d.page, 500)), safe_(clean_(d.referrer, 500)), ''];
    sh.appendRow(row);
    var r = sh.getLastRow();

    var lines = ['🏡 Нова заявка на перегляд — Малютянка', '', 'Ім’я: ' + name, 'Телефон: ' + phone];
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function (k) {
      if (d[k]) lines.push(k + ': ' + clean_(d[k]));
    });
    if (d.gclid) lines.push('Google Ads (gclid): так');
    lines.push('', 'Час: ' + Utilities.formatDate(new Date(), 'Europe/Kiev', 'dd.MM.yyyy HH:mm'));

    var tg = sendTelegram_(lines.join('\n'));
    sh.getRange(r, HEADERS.length).setValue(tg.ok ? 'надіслано' : 'помилка: ' + tg.error);

    return json_({ ok: true }); // заявка збережена в таблиці
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Перевірка, що веб-додаток працює (відкрийте його адресу в браузері). */
function doGet() {
  return ContentService.createTextOutput('Заявки Малютянка: працює');
}

/* ---------- Налаштування бота ---------- */
function setupBot() {
  var ui = SpreadsheetApp.getUi();
  var props = PropertiesService.getScriptProperties();
  props.setProperty('SHEET_ID', SpreadsheetApp.getActiveSpreadsheet().getId());
  getSheet_();

  var res = ui.prompt('Підключення Telegram',
    'Вставте токен бота від @BotFather (вигляд 123456789:AA...).\n' +
    'Бот має бути доданий у групу, куди надходитимуть заявки.',
    ui.ButtonSet.OK_CANCEL);
  if (res.getSelectedButton() !== ui.Button.OK) return;
  var token = res.getResponseText().trim();

  var me = tgCall_(token, 'getMe', {});
  if (!me.ok) { ui.alert('Токен не підходить. Скопіюйте його з повідомлення @BotFather ще раз.'); return; }

  var upd = tgCall_(token, 'getUpdates', {});
  var chatId = null, chatTitle = '';
  if (upd.ok && upd.result && upd.result.length) {
    // Спершу шукаємо групу, куди додано бота; якщо групи немає — особистий чат.
    var fallback = null;
    for (var i = upd.result.length - 1; i >= 0; i--) {
      var u = upd.result[i];
      var m = u.message || u.my_chat_member || u.channel_post;
      if (!m || !m.chat) continue;
      if (u.my_chat_member && /left|kicked/.test(u.my_chat_member.new_chat_member.status)) continue;
      if (m.chat.type === 'group' || m.chat.type === 'supergroup') {
        chatId = m.chat.id; chatTitle = m.chat.title || ''; break;
      }
      if (!fallback) fallback = m.chat;
    }
    if (!chatId && fallback) { chatId = fallback.id; chatTitle = fallback.first_name || ''; }
  }
  if (!chatId) {
    ui.alert('Бот @' + me.result.username + ' підключений, але ще не бачить вашого чату.\n\n' +
             'Додайте бота в групу для заявок (або напишіть у групі будь-що) і запустіть «Підключити бота» ще раз.');
    return;
  }

  props.setProperty('TG_TOKEN', token);
  props.setProperty('TG_CHAT_ID', String(chatId));
  var t = sendTelegram_('✅ Бот підключено. Сюди надходитимуть заявки з сайту котеджного містечка в Малютянці.');
  ui.alert(t.ok ? 'Готово! Заявки надходитимуть у чат: ' + chatTitle + '. Перевірте Telegram.'
                : 'Не вдалося надіслати повідомлення: ' + t.error);
}

function sendTest() {
  var t = sendTelegram_('🔔 Тестове повідомлення з таблиці заявок Малютянка.');
  SpreadsheetApp.getUi().alert(t.ok ? 'Надіслано. Перевірте Telegram.' : 'Помилка: ' + t.error);
}

/* ---------- Допоміжне ---------- */
function sendTelegram_(text) {
  var p = PropertiesService.getScriptProperties();
  var token = p.getProperty('TG_TOKEN'), chat = p.getProperty('TG_CHAT_ID');
  if (!token || !chat) return { ok: false, error: 'бот не підключений' };
  var r = tgCall_(token, 'sendMessage', { chat_id: chat, text: text, disable_web_page_preview: 'true' });
  return r.ok ? { ok: true } : { ok: false, error: r.description || 'невідома помилка' };
}

function tgCall_(token, method, payload) {
  try {
    var resp = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/' + method,
      { method: 'post', payload: payload, muteHttpExceptions: true });
    return JSON.parse(resp.getContentText());
  } catch (err) {
    return { ok: false, description: String(err) };
  }
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID'));
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.getSheets()[0];
    sh.setName(SHEET_NAME);
  }
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#ece5da');
    sh.setFrozenRows(1);
    sh.getRange('A:A').setNumberFormat('dd.MM.yyyy HH:mm');
    sh.setColumnWidth(1, 140); sh.setColumnWidth(2, 160); sh.setColumnWidth(3, 150);
  }
  return sh;
}

function clean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max || 200);
}

/** Не даємо тексту з форми стати формулою в таблиці. */
function safe_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
