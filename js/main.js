/* ==========================================================
   Котеджне містечко в Малютянці — скрипти сайту
   ========================================================== */
(function () {
  'use strict';

  document.documentElement.classList.remove('no-js');
  var CFG = window.SITE_CONFIG || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Безпечне сховище (на деяких iOS у приватному режимі недоступне) ---------- */
  var store = {
    get: function (k) { try { return window.sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  };

  /* ==========================================================
     1. Аналітика: Google Tag Manager / GA4 / події
     ========================================================== */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  function loadScript(src) {
    var s = document.createElement('script');
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  if (CFG.GTM_ID) {
    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    loadScript('https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(CFG.GTM_ID));
  }
  if (CFG.GA4_ID || CFG.GOOGLE_ADS_CONVERSION) {
    var firstId = CFG.GA4_ID || CFG.GOOGLE_ADS_CONVERSION.split('/')[0];
    loadScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(firstId));
    window.gtag('js', new Date());
    if (CFG.GA4_ID) window.gtag('config', CFG.GA4_ID);
    if (CFG.GOOGLE_ADS_CONVERSION) window.gtag('config', CFG.GOOGLE_ADS_CONVERSION.split('/')[0]);
  }

  /** Відправляє подію в dataLayer (для GTM) і в gtag (для GA4 напряму). */
  function track(eventName, params) {
    params = params || {};
    var payload = { event: eventName };
    for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) payload[k] = params[k];
    window.dataLayer.push(payload);
    if (CFG.GA4_ID && typeof window.gtag === 'function') window.gtag('event', eventName, params);
  }

  /* ==========================================================
     2. UTM-мітки: зберігаємо з першого заходу на сайт
     ========================================================== */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid'];
  (function captureUtm() {
    var params;
    try { params = new URLSearchParams(window.location.search); } catch (e) { return; }
    UTM_KEYS.forEach(function (k) {
      var v = params.get(k);
      if (v) store.set(k, v.slice(0, 200));
    });
  })();
  function getUtm() {
    var o = {};
    UTM_KEYS.forEach(function (k) { o[k] = store.get(k) || ''; });
    return o;
  }

  /* ==========================================================
     3. Контакти з config.js
     ========================================================== */
  var hasPhone = !!(CFG.PHONE_LINK && /^\+?\d{10,13}$/.test(CFG.PHONE_LINK.replace(/[\s()-]/g, '')));
  var phoneHref = hasPhone ? 'tel:' + CFG.PHONE_LINK.replace(/[\s()-]/g, '') : '';
  var phoneText = CFG.PHONE_TEXT || CFG.PHONE_LINK || '';

  $$('[data-phone-link]').forEach(function (a) {
    if (hasPhone) {
      a.setAttribute('href', phoneHref);
      a.setAttribute('data-has-phone', '');
      if (a.hasAttribute('data-phone-text')) a.textContent = phoneText;
      var t = $('[data-phone-text]', a); if (t) t.textContent = phoneText;
      if (a.classList.contains('nav__phone')) a.textContent = phoneText;
    } else {
      a.removeAttribute('href');
      var wrap = a.closest('.cta__call, li');
      (wrap || a).hidden = true;
    }
  });

  // Відстеження кліків по телефону (у т.ч. посилань, доданих вручну)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a) track('phone_click', { phone_location: a.className || 'link' });
  });

  if (CFG.EMAIL) {
    var li = $('#footerEmail'), ea = $('[data-email-link]');
    if (li && ea) { ea.href = 'mailto:' + CFG.EMAIL; ea.textContent = CFG.EMAIL; li.hidden = false; }
  }

  var ICONS = {
    instagram: '<path d="M12 7.3A4.7 4.7 0 1 0 16.7 12 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 3-3 3 3 0 0 1-3 3zm6-7.9a1.1 1.1 0 1 1-1.1-1.1A1.1 1.1 0 0 1 18 7.1zM21.9 8a5.4 5.4 0 0 0-1.5-3.9A5.4 5.4 0 0 0 16.5 2.6C15 2.5 9 2.5 7.5 2.6a5.4 5.4 0 0 0-3.9 1.5A5.4 5.4 0 0 0 2.1 8c-.1 1.5-.1 6.5 0 8a5.4 5.4 0 0 0 1.5 3.9 5.4 5.4 0 0 0 3.9 1.5c1.5.1 7.5.1 9 0a5.4 5.4 0 0 0 3.9-1.5 5.4 5.4 0 0 0 1.5-3.9c.1-1.5.1-6.5 0-8z"/>',
    facebook: '<path d="M14 8V6.2c0-.8.2-1.2 1.4-1.2H17V2h-2.6C11.3 2 10 3.5 10 6v2H8v3h2v11h4V11h2.7L17 8z"/>',
    telegram: '<path d="M21.4 3.6 2.9 10.7c-1.3.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8s.6-.2.9-.5l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8L22.9 5c.3-1.3-.5-1.9-1.5-1.4zM9.5 14.2l-.4 4 -1.4-4.6L18.4 7z"/>',
    viber: '<path d="M12 2C7 2 3 5.4 3 10.3c0 2.7 1.3 5 3.4 6.6V21l3.3-2c.8.2 1.6.3 2.3.3 5 0 9-3.5 9-8.4S17 2 12 2zm4.5 12.1c-.3.6-1.2 1.1-1.7 1.1-1.3.1-4.7-1.4-6.4-4.3-.6-1.1-.8-2-.4-2.7.3-.5.8-.9 1.2-.9h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c-.1.1-.1.3 0 .5.7 1.3 1.7 2.1 3 2.6.2.1.4 0 .5-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.2.6z"/>'
  };
  var socials = $('#socials');
  if (socials && CFG.SOCIALS) {
    Object.keys(CFG.SOCIALS).forEach(function (k) {
      var url = CFG.SOCIALS[k];
      if (!url || !ICONS[k]) return;
      var a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', k);
      a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICONS[k] + '</svg>';
      socials.appendChild(a);
    });
  }

  /* ==========================================================
     4. Шапка, меню, активний пункт навігації
     ========================================================== */
  var header = $('#header'), burger = $('#burger'), nav = $('#nav'), fab = $('.fab-call');

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    header.classList.toggle('is-solid', y > 40);
    if (fab) fab.classList.toggle('is-visible', y > window.innerHeight * 0.6);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрити меню' : 'Відкрити меню');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth > 960) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false); });

  var links = $$('.nav__link');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var s = $(l.getAttribute('href')); if (s) secObs.observe(s); });
  }

  /* ==========================================================
     5. Поява блоків при прокрутці
     ========================================================== */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var rObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); rObs.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    reveals.forEach(function (el, i) { el.style.transitionDelay = (i % 4) * 70 + 'ms'; rObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ==========================================================
     6. Галерея: фільтри + лайтбокс
     ========================================================== */
  var lb = $('#lightbox'), lbImg = $('.lightbox__img', lb), lbCap = $('.lightbox__caption', lb);
  var lbItems = [], lbIndex = 0, lastFocus = null;

  function lbShow(i) {
    lbIndex = (i + lbItems.length) % lbItems.length;
    var it = lbItems[lbIndex];
    lbImg.classList.add('is-loading');
    lbImg.onload = function () { lbImg.classList.remove('is-loading'); };
    lbImg.src = it.src;
    lbImg.alt = it.caption || '';
    lbCap.textContent = it.caption + (lbItems.length > 1 ? '  ·  ' + (lbIndex + 1) + ' / ' + lbItems.length : '');
    // попереднє завантаження сусідніх фото
    if (lbItems.length > 1) [lbIndex + 1, lbIndex - 1].forEach(function (n) {
      var p = new Image(); p.src = lbItems[(n + lbItems.length) % lbItems.length].src;
    });
  }
  function lbOpen(items, index) {
    lbItems = items; lastFocus = document.activeElement;
    lb.classList.toggle('is-single', items.length < 2);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    lbShow(index);
    $('.lightbox__close', lb).focus();
  }
  function lbClose() {
    lb.classList.remove('is-open');
    document.body.style.overflow = '';
    setTimeout(function () { lb.hidden = true; lbImg.removeAttribute('src'); }, 250);
    if (lastFocus) lastFocus.focus();
  }
  $('.lightbox__close', lb).addEventListener('click', lbClose);
  $('.lightbox__prev', lb).addEventListener('click', function () { lbShow(lbIndex - 1); });
  $('.lightbox__next', lb).addEventListener('click', function () { lbShow(lbIndex + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__figure')) lbClose(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
    if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
  });
  // свайпи на телефоні
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null || lbItems.length < 2) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
  });

  var gItems = $$('.g-item');
  gItems.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var visible = gItems.filter(function (x) { return !x.classList.contains('is-hidden'); });
      lbOpen(visible.map(function (x) { return { src: x.getAttribute('href'), caption: x.getAttribute('data-caption') || '' }; }), visible.indexOf(a));
    });
  });
  $$('.js-lightbox-single').forEach(function (b) {
    b.addEventListener('click', function () {
      lbOpen([{ src: b.getAttribute('data-full'), caption: b.getAttribute('data-caption') || '' }], 0);
    });
  });

  $$('.filter').forEach(function (f) {
    f.addEventListener('click', function () {
      var cat = f.getAttribute('data-filter');
      $$('.filter').forEach(function (x) {
        x.classList.toggle('is-active', x === f);
        x.setAttribute('aria-selected', String(x === f));
      });
      gItems.forEach(function (it) {
        it.classList.toggle('is-hidden', cat !== 'all' && it.getAttribute('data-cat') !== cat);
      });
    });
  });

  /* ==========================================================
     7. Карта (підвантажується, коли блок наближається до екрана)
     ========================================================== */
  var map = $('#map');
  function loadMap() {
    if (!map || map.getAttribute('data-loaded')) return;
    map.setAttribute('data-loaded', '1');
    var exact = !!CFG.MAP_EMBED_URL;
    var src = exact ? CFG.MAP_EMBED_URL
      : 'https://maps.google.com/maps?q=' + encodeURIComponent('Малютянка, Київська область, Україна') + '&z=13&output=embed';
    var ifr = document.createElement('iframe');
    ifr.src = src; ifr.loading = 'lazy'; ifr.title = 'Карта: Малютянка, Київська область';
    ifr.referrerPolicy = 'no-referrer-when-downgrade';
    ifr.setAttribute('allowfullscreen', '');
    map.innerHTML = '';
    map.appendChild(ifr);
    if (!exact) {
      var note = document.createElement('div');
      note.className = 'map__note';
      note.textContent = 'Показано село Малютянка. Точне розташування містечка буде додано найближчим часом.';
      map.appendChild(note);
    }
  }
  if (CFG.MAP_ROUTE_URL) { var rl = $('#routeLink'); if (rl) rl.href = CFG.MAP_ROUTE_URL; }
  if (map) {
    if ('IntersectionObserver' in window) {
      var mObs = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { loadMap(); mObs.disconnect(); } }, { rootMargin: '400px' });
      mObs.observe(map);
    } else { loadMap(); }
  }

  /* ==========================================================
     8. Форма заявки: маска телефону, перевірка, відправка
     ========================================================== */
  var form = $('#leadForm');
  var nameI = $('#name'), phoneI = $('#phone'), status = $('#formStatus');

  /** Приводить будь-яке введення до 12 цифр формату 380XXXXXXXXX */
  function phoneDigits(v) {
    var d = String(v || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.indexOf('3800') === 0) d = '380' + d.slice(4); // після автопрефікса «+38 (0» користувач набирає 0XX…
    if (d.indexOf('380') === 0) { /* ok */ }
    else if (d.indexOf('80') === 0) d = '3' + d;
    else if (d.indexOf('0') === 0) d = '38' + d;
    else if (d.indexOf('38') === 0 && d.length > 2) d = '380' + d.slice(3);
    else if (d === '3' || d === '38') { /* користувач ще набирає */ }
    else d = '380' + d;
    return d.slice(0, 12);
  }
  function formatPhone(d) {
    if (!d) return '';
    var r = '+38';
    var rest = d.slice(2); // 0XXXXXXXXX
    if (rest.length) r += ' (' + rest.slice(0, 3);
    if (rest.length >= 3) r += ')';
    if (rest.length > 3) r += ' ' + rest.slice(3, 6);
    if (rest.length > 6) r += '-' + rest.slice(6, 8);
    if (rest.length > 8) r += '-' + rest.slice(8, 10);
    return r;
  }
  // Українські мобільні та стаціонарні коди: 0 + 2 цифри (не 0)
  function phoneValid(d) { return /^380[1-9]\d{8}$/.test(d); }

  phoneI.addEventListener('input', function () {
    var d = phoneDigits(phoneI.value);
    phoneI.value = formatPhone(d);
    caretToEnd();
    if (phoneI.parentNode.classList.contains('has-error') && phoneValid(d)) setError(phoneI, '');
  });
  function caretToEnd() {
    var n = phoneI.value.length;
    try { phoneI.setSelectionRange(n, n); } catch (e) { /* ignore */ }
  }
  phoneI.addEventListener('focus', function () {
    if (!phoneI.value) phoneI.value = '+38 (0';
    setTimeout(caretToEnd, 0);
  });
  phoneI.addEventListener('blur', function () {
    if (phoneDigits(phoneI.value).length <= 3) phoneI.value = '';
  });
  nameI.addEventListener('input', function () { if (nameI.value.trim().length >= 2) setError(nameI, ''); });

  function setError(input, msg) {
    var f = input.parentNode;
    f.classList.toggle('has-error', !!msg);
    $('.field__error', f).textContent = msg;
    input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }
  function setStatus(type, html) {
    status.className = 'form__status' + (type ? ' is-' + type : '');
    status.innerHTML = html || '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    setStatus('', '');
    var name = nameI.value.trim();
    var digits = phoneDigits(phoneI.value);
    var ok = true;

    if (name.length < 2) { setError(nameI, 'Вкажіть, будь ласка, ваше ім’я'); ok = false; } else setError(nameI, '');
    if (!phoneValid(digits)) { setError(phoneI, 'Введіть номер у форматі +38 (0XX) XXX-XX-XX'); ok = false; } else setError(phoneI, '');
    if (!ok) { (name.length < 2 ? nameI : phoneI).focus(); return; }

    if (form.website.value) return; // спам-бот

    var utm = getUtm();
    UTM_KEYS.forEach(function (k) { if (form[k]) form[k].value = utm[k]; });
    form.page.value = window.location.href;

    var lead = {
      name: name,
      phone: '+' + digits,
      page: window.location.href,
      referrer: document.referrer || '',
      created_at: new Date().toISOString()
    };
    UTM_KEYS.forEach(function (k) { lead[k] = utm[k]; });

    // Відправку ще не підключено — чесно повідомляємо, без фальшивого «Дякуємо»
    if (!CFG.LEAD_ENDPOINT) {
      track('lead_not_sent', { reason: 'endpoint_not_configured' });
      var callHtml = hasPhone
        ? ' Щоб записатися на перегляд, зателефонуйте нам: <a href="' + phoneHref + '">' + phoneText + '</a>.'
        : ' Контактний телефон буде додано найближчим часом.';
      setStatus('info', 'Онлайн-відправлення заявок ще налаштовується, тому вашу заявку <b>не надіслано</b>.' + callHtml);
      if (window.console && console.info) console.info('[lead] LEAD_ENDPOINT не налаштовано у js/config.js. Дані заявки:', lead);
      return;
    }

    var btn = $('button[type="submit"]', form);
    var btnText = btn.textContent;
    btn.disabled = true; btn.textContent = 'Надсилаємо…';

    // text/plain — «простий» запит без попередньої CORS-перевірки:
    // так його приймає Google Apps Script і будь-який вебхук, що читає JSON із тіла.
    fetch(CFG.LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(lead),
      redirect: 'follow'
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json().catch(function () { return {}; });
    }).then(function (res) {
      if (res && res.ok === false) throw new Error(res.error || 'rejected');
      track('lead_submit', { form: 'viewing_request' });
      if (CFG.GOOGLE_ADS_CONVERSION && typeof window.gtag === 'function') {
        window.gtag('event', 'conversion', { send_to: CFG.GOOGLE_ADS_CONVERSION });
      }
      form.reset();
      setStatus('ok', 'Дякуємо! Заявку отримано — ми зателефонуємо вам найближчим часом, щоб узгодити час перегляду.');
    }).catch(function () {
      track('lead_error');
      setStatus('error', 'Не вдалося надіслати заявку. Спробуйте ще раз' + (hasPhone ? ' або зателефонуйте: <a href="' + phoneHref + '">' + phoneText + '</a>.' : '.'));
    }).then(function () {
      btn.disabled = false; btn.textContent = btnText;
    });
  });

  /* ---------- Рік у футері ---------- */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
