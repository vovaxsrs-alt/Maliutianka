/* =====================================================================
   НАЛАШТУВАННЯ САЙТУ — редагуйте тільки цей файл.
   Після зміни просто збережіть файл і оновіть сторінку.
   ===================================================================== */
window.SITE_CONFIG = {
  /* Телефон для дзвінків. Формат для посилання: +380XXXXXXXXX.
     Поки PHONE_LINK порожній, на сайті показується заглушка. */
  PHONE_LINK: '',                 // наприклад: '+380671234567'
  PHONE_TEXT: '',                 // наприклад: '+38 (067) 123-45-67'

  EMAIL: '',                      // наприклад: 'sales@example.com'

  /* Соціальні мережі (залиште порожнім, щоб не показувати) */
  SOCIALS: {
    instagram: '',                // 'https://instagram.com/...'
    facebook: '',
    telegram: '',                 // 'https://t.me/...'
    viber: ''                     // 'viber://chat?number=%2B380...'
  },

  /* Аналітика. Вставте ID — код підключиться автоматично. */
  GTM_ID: '',                     // Google Tag Manager, напр. 'GTM-XXXXXXX'
  GA4_ID: '',                     // Google Analytics 4, напр. 'G-XXXXXXXXXX' (якщо не через GTM)
  GOOGLE_ADS_CONVERSION: '',      // напр. 'AW-123456789/AbCdEfGh' — конверсія за заявку

  /* Відправлення заявок.
     Порожньо = відправку ще НЕ підключено (сайт чесно про це повідомить
     і запропонує зателефонувати). Варіанти:
       'send.php'                    — PHP-скрипт у комплекті (Telegram / e-mail), див. README
       'https://ваша-crm/webhook'    — будь-який вебхук CRM, що приймає JSON POST */
  LEAD_ENDPOINT: 'https://script.google.com/macros/s/AKfycbwdL_yVaVMJF9rd-fQCrjCEa_pXiYgVsx-mUplFGSTSmugRC2RcDKnPrjH6UBAG6Wmy/exec', // Google Таблиця «Заявки Малютянка» + Telegram

  /* Карта. Вставте посилання з Google Maps → «Поділитися» → «Вбудувати карту» (лише src).
     Поки порожньо — показується загальна карта села Малютянка. */
  MAP_EMBED_URL: '',
  MAP_ROUTE_URL: ''               // посилання «Відкрити в Google Maps» на точну точку
};
