/* =========================================================
   Countdown — lógica del placeholder
   ---------------------------------------------------------
   CONFIG (editar solo estas constantes)
   ========================================================= */
const LAUNCH_ISO = '2026-12-22T11:00:00-03:00'; // martes 22-dic-2026 11:00, Buenos Aires (UTC-3)
const RELOAD_FIRST_DELAY_MS = 3000;  // espera al llegar a 0 antes del primer reload
const RELOAD_RETRY_DELAY_MS = 5000;  // espera entre reintentos siguientes
const MAX_RELOADS = 3;               // tope de reloads automáticos por sesión
const LANG_KEY = 'tts-lang';         // misma clave que el sitio principal (js/i18n.js)
const RETRY_KEY = 'tts-countdown-reloads';

/* Modo test: ?test=N cuenta N segundos desde que carga la página, ignora LAUNCH_ISO
   y NO recarga al llegar a 0 (solo para probar el diseño). */

(() => {
  'use strict';

  /* ---------- Textos ----------
     Mismo enfoque que js/i18n.js: EN por defecto, ES si el visitante lo eligió
     (localStorage 'tts-lang'). Acá el inglés también está en el diccionario porque
     los estados dinámicos (Lanzando…) deben poder volver a EN. */
  const STRINGS = {
    en: {
      pageTitle: 'The Typesetter | Launching soon',
      eyebrow: 'Our website is under construction.',
      title: 'We’re building<br><strong class="gate__title-strong">something new</strong>.',
      text: 'For 20 years, we’ve taken on the complex side of global content so our clients don’t have to. Now we’re adding video production and brand &amp; marketing to what we already do best.',
      tag1: 'Content Globalization', tag2: 'Digital Accessibility', tag3: 'Video Production', tag4: 'Brand &amp; Marketing',
      linkedin: 'Find us on LinkedIn',
      days: 'Days', hours: 'Hours', minutes: 'Min', seconds: 'Sec',
      launching: 'Launching…',
      refresh: 'This is taking longer than expected. Please refresh the page.',
      timerAria: 'Time left until launch',
      langAria: 'Language',
      srRemaining: (d, h, m) => `${d} days, ${h} hours and ${m} minutes until launch`
    },
    es: {
      pageTitle: 'The Typesetter | Próximo lanzamiento',
      eyebrow: 'Nuestro sitio web está en construcción.',
      title: 'Estamos construyendo<br><strong class="gate__title-strong">algo nuevo</strong>.',
      text: 'Durante 20 años nos hicimos cargo del lado complejo del contenido global para que nuestros clientes no tengan que hacerlo. Ahora sumamos producción de video y marca y marketing a lo que ya hacemos mejor.',
      tag1: 'Globalización de contenido', tag2: 'Accesibilidad digital', tag3: 'Producción de video', tag4: 'Marca y marketing',
      linkedin: 'Encuéntranos en LinkedIn',
      days: 'Días', hours: 'Horas', minutes: 'Min', seconds: 'Seg',
      launching: 'Lanzando…',
      refresh: 'Está tardando más de lo esperado. Actualiza la página.',
      timerAria: 'Tiempo restante para el lanzamiento',
      langAria: 'Idioma',
      srRemaining: (d, h, m) => `Faltan ${d} días, ${h} horas y ${m} minutos para el lanzamiento`
    }
  };

  const gate = document.getElementById('gate');
  const statusEl = document.getElementById('status');
  const srEl = document.getElementById('countdownSr');
  const switchEl = document.getElementById('langSwitch');
  const valueEls = {
    days: document.querySelector('[data-unit="days"]'),
    hours: document.querySelector('[data-unit="hours"]'),
    minutes: document.querySelector('[data-unit="minutes"]'),
    seconds: document.querySelector('[data-unit="seconds"]')
  };

  /* ---------- i18n ---------- */
  let lang = 'en';
  const t = (key) => (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key];

  const applyLang = (next) => {
    lang = next;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.innerHTML = t(el.dataset.i18n); // textos propios, con HTML mínimo
    });
    document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
      el.dataset.i18nAttr.split(';').filter(Boolean).forEach((pair) => {
        const [attr, key] = pair.split(':');
        el.setAttribute(attr, t(key));
      });
    });
    switchEl.querySelectorAll('.lang-switch__btn').forEach((b) => {
      const on = b.dataset.lang === lang;
      b.setAttribute('aria-pressed', String(on));
    });
    switchEl.dataset.lang = lang;
    lastSrMinute = -1; // fuerza reescribir el resumen para lectores de pantalla
    render();
  };

  let saved = null;
  try { saved = localStorage.getItem(LANG_KEY); } catch (e) {}

  switchEl.addEventListener('click', (e) => {
    const btn = e.target.closest('.lang-switch__btn');
    if (!btn || btn.dataset.lang === lang) return;
    applyLang(btn.dataset.lang);
    try { localStorage.setItem(LANG_KEY, btn.dataset.lang); } catch (err) {}
  });

  /* ---------- Tiempo ---------- */
  const params = new URLSearchParams(location.search);
  const testSeconds = parseInt(params.get('test'), 10);
  const isTest = Number.isFinite(testSeconds) && testSeconds > 0;
  const target = isTest ? Date.now() + testSeconds * 1000 : Date.parse(LAUNCH_ISO);

  let clockOffset = 0; // reloj del servidor - reloj del visitante
  const now = () => Date.now() + clockOffset;

  // Corrige relojes mal puestos usando el header Date del servidor (si responde).
  // Devuelve una promesa que SIEMPRE se resuelve (máx. 1,5 s de espera).
  const syncClock = () => {
    if (isTest || !window.fetch) return Promise.resolve();
    const req = fetch('/countdown/index.html', { method: 'HEAD', cache: 'no-store' })
      .then((res) => {
        const d = Date.parse(res.headers.get('Date'));
        if (Number.isFinite(d)) clockOffset = d - Date.now();
      })
      .catch(() => {});
    return Promise.race([req, new Promise((r) => setTimeout(r, 1500))]);
  };

  const pad = (n) => String(n).padStart(2, '0');
  let lastSrMinute = -1;
  let launched = false;

  const secondsLeft = () => {
    if (!Number.isFinite(target)) return 0;
    return Math.max(0, Math.ceil((target - now()) / 1000));
  };

  function render() {
    const total = secondsLeft();
    const d = Math.floor(total / 86400);
    const h = Math.floor((total % 86400) / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    valueEls.days.textContent = pad(d);
    valueEls.hours.textContent = pad(h);
    valueEls.minutes.textContent = pad(m);
    valueEls.seconds.textContent = pad(s);

    const minuteKey = Math.floor(total / 60);
    if (minuteKey !== lastSrMinute && total > 0) {
      lastSrMinute = minuteKey;
      srEl.textContent = t('srRemaining')(d, h, m);
    }
    return total;
  }

  /* ---------- Llegada a 0 ---------- */
  const setStatus = (key) => {
    statusEl.hidden = false;
    statusEl.dataset.i18n = key;
    statusEl.innerHTML = t(key);
  };

  const readReloads = () => {
    try { return parseInt(sessionStorage.getItem(RETRY_KEY), 10) || 0; } catch (e) { return null; }
  };
  const writeReloads = (n) => {
    try { sessionStorage.setItem(RETRY_KEY, String(n)); } catch (e) {}
  };

  function onLaunch() {
    if (launched) return;
    launched = true;
    gate.classList.add('gate--launching');
    setStatus('launching');

    if (isTest) {
      console.info('[countdown] modo test: recarga omitida');
      return;
    }

    const done = readReloads();
    // sessionStorage no disponible -> no se puede proteger contra loops: no recargar
    if (done === null || done >= MAX_RELOADS) {
      setStatus('refresh');
      return;
    }
    writeReloads(done + 1);
    setTimeout(() => location.reload(), done === 0 ? RELOAD_FIRST_DELAY_MS : RELOAD_RETRY_DELAY_MS);
  }

  /* ---------- Arranque ---------- */
  applyLang(saved === 'es' ? 'es' : 'en');

  render(); // primer pintado con el reloj local, mientras se sincroniza con el servidor

  syncClock().then(() => {
    if (secondsLeft() > 0 && !isTest) writeReloads(0); // cuenta genuina: reinicia el contador de reloads

    const tick = () => {
      if (render() === 0) {
        clearInterval(timer);
        onLaunch();
      }
    };
    const timer = setInterval(tick, 250);
    tick();
  });
})();
