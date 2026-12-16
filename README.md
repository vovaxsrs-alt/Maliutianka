# Сайт котеджного містечка в Малютянці

Односторінковий продаючий сайт (HTML + CSS + JavaScript, без збірки). Працює на будь-якому хостингу.

## Структура

```
index.html              — сторінка сайту (усі блоки)
css/style.css           — стилі
js/config.js            — ⚙️ НАЛАШТУВАННЯ: телефон, соцмережі, GTM/GA4, відправка заявок, карта
js/main.js              — меню, галерея, форма, аналітика, UTM
send.php                — прийом заявок → Telegram / e-mail (для PHP-хостингу)
download-photos.bat/.ps1— завантажити фото локально (див. нижче)
favicon.svg, robots.txt, sitemap.xml
```

## Що заповнити перед запуском

Усе редагується в **js/config.js**:

| Параметр | Що це |
|---|---|
| `PHONE_LINK`, `PHONE_TEXT` | Телефон. Поки порожньо — кнопки дзвінка приховані |
| `EMAIL`, `SOCIALS` | Пошта і соцмережі для футера |
| `GTM_ID` | Google Tag Manager (`GTM-XXXXXXX`) |
| `GA4_ID` | Google Analytics 4 (якщо без GTM) |
| `GOOGLE_ADS_CONVERSION` | Конверсія Google Ads за заявку (`AW-.../...`) |
| `LEAD_ENDPOINT` | Куди надсилати заявки (див. нижче). Поки порожньо — форма чесно повідомляє, що відправку не підключено |
| `MAP_EMBED_URL`, `MAP_ROUTE_URL` | Точна точка на карті (Google Maps → Поділитися → Вбудувати карту) |

Також у `index.html`, `robots.txt`, `sitemap.xml` замініть `https://example.com/` на ваш домен.

## Підключення заявок

**Telegram / e-mail (PHP-хостинг):** відкрийте `send.php`, заповніть `TG_BOT_TOKEN` і `TG_CHAT_ID` (та/або `MAIL_TO`), потім у `js/config.js` вкажіть `LEAD_ENDPOINT: 'send.php'`.

**CRM:** вкажіть у `LEAD_ENDPOINT` адресу вебхука CRM. Форма надсилає JSON:
`name, phone (+380XXXXXXXXX), page, referrer, created_at, utm_source, utm_medium, utm_campaign, utm_term, utm_content, gclid`.

Сервер має повернути HTTP 200 (і, за бажання, `{"ok": true}`). Лише тоді відвідувач побачить «Дякуємо».

## Аналітика та реклама

У `dataLayer` (GTM) надсилаються події:

- `lead_submit` — заявку успішно відправлено (використовуйте як конверсію);
- `phone_click` — натискання на номер телефону;
- `lead_error`, `lead_not_sent` — службові.

UTM-мітки та `gclid` зберігаються з першого заходу і додаються до кожної заявки.

## Фотографії

Зараз фото підвантажуються з оголошень на OLX і ЛУН (у різних розмірах для швидкості). Щоб сайт не залежав від оголошення,
запустіть на комп'ютері **download-photos.bat**: він завантажить усі фото в папку `images/` і переключить `index.html` на локальні файли
(стара версія зберігається як `index.olx-backup.html`).

## Публікація

Завантажте вміст папки на хостинг (у корінь сайту) — нічого збирати не потрібно.
