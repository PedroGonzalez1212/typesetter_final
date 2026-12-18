/* =========================================================
   The Typesetter — selector de idioma (EN por defecto / ES)
   - El inglés vive en el HTML (default, SEO). Se guarda tal cual
     al cargar, así se puede volver a él sin recargar.
   - El español está en TRANSLATIONS.es:
       data-i18n="clave"                  -> reemplaza el innerHTML
       data-i18n-attr="attr:clave;a2:k2"  -> reemplaza atributos
   - Textos dinámicos de main.js: window.TTS.t('clave', 'fallback').
   - Debe cargarse ANTES de main.js (para que el título del hero
     se escriba ya en el idioma guardado).
   ========================================================= */
(() => {
  'use strict';

  const TRANSLATIONS = {
    es: {
      /* --- accesibilidad / genéricos --- */
      'skip': 'Saltar al contenido principal',
      'nav.aria': 'Principal',

      /* --- hero --- */
      'hero.title': '<span><b>Simplificamos</b> la<br><span class="nowrap">comunicación global</span></span>',
      'nav.services': 'Servicios',
      'nav.method': 'Metodología',
      'nav.brand': 'La evolución de nuestra marca',
      'nav.contact': 'Contáctanos',

      /* --- experiencia --- */
      'ex.title': 'Experiencia',
      'ex1.title': 'E-learning<br>y video',
      'ex1.sub': 'Cursos de e-learning, cápsulas con IA, motion graphics, piezas educativas y recursos digitales para capacitaciones.',
      'ex1.desc': 'El video y el contenido digital son piezas clave en la comunicación actual. Creamos y adaptamos de manera atractiva todo tipo de recursos que te ayudarán a enseñar, informar, presentar, comunicar y entretener. Desde la idea inicial hasta la producción final, convertimos tus mensajes en contenido que conecta con tu audiencia.',
      'ex2.title': 'Marketing<br>e identidad',
      'ex2.sub': 'Branding, sitios web, landing pages, campañas en redes sociales y análisis de datos.',
      'ex2.desc': 'Una marca se construye con distintos elementos que deben funcionar en conjunto: mensajes, identidad visual, contenido y materiales de marketing. Te ayudamos a crear una experiencia de marca coherente en todos tus puntos de contacto, para que cada detalle refleje tu esencia, fortalezca lo que te hace único y te diferencie.',
      'ex3.title': 'Accesibilidad<br>digital',
      'ex3.sub': 'Adaptación de documentos, impresión en letra grande, textos alternativos, audiodescripción y subtítulos.',
      'ex3.desc': 'Eliminar barreras y cumplir con los estándares de inclusión ya no es opcional: es esencial. Nos tomamos esta responsabilidad muy en serio y te ayudamos a garantizar que todas las personas puedan comprender y usar tu contenido, independientemente de cómo accedan a la información.',
      'ex4.title': 'Contenido<br>sin fronteras',
      'ex4.sub': 'Traducción, DTP multilingüe, localización de video, subtitulado, voice-over y doblaje.',
      'ex4.desc': 'Nos aseguramos de que tu contenido conecte con cada audiencia, adaptándolo a distintos idiomas, culturas y mercados, sin importar el formato o el medio. Trabajamos para que cada mensaje conserve su intención original, mantenga la voz de tu marca y genere el mismo impacto donde sea que llegue.',

      'f1.title': 'Todos los<br>idiomas',
      'f1.text': 'Nuestro equipo de lingüistas y traductores especializados hace posible que tus mensajes lleguen a audiencias <b>de todo el mundo</b>. Trabajamos con distintas culturas y sistemas de escritura, de izquierda a derecha y de derecha a izquierda, para que <b>nada se pierda en la traducción</b> y cada contenido conserve su intención original.',
      'f2.title': 'Cualquier<br>formato',
      'f2.text': 'La variedad de medios y plataformas de hoy no nos intimida: <b>nos inspira.</b> Nos hacemos cargo de cada proyecto, por complejo que sea, y seguimos de cerca los avances en comunicación y las formas en que las personas crean, comparten y consumen contenido. Sea cual sea el desafío, <b>estamos listos para <span class="nowrap">asumirlo.</span></b>',
      'f3.title': 'Todas las<br>herramientas',
      'f3.text': 'Hay algo que todos en el equipo tenemos en común: estamos aprendiendo constantemente. Nos encanta <b>explorar</b> nuevas tecnologías, <b>dominar</b> herramientas y <b>encontrar</b> mejores formas de hacer las cosas. Si ya conocemos lo que necesitas, estamos listos. Si no, aceptamos <b>el desafío de aprenderlo.</b>',

      /* --- metodología --- */
      'method.title': 'Metodología',
      's1.label': 'Explorar',
      's1.text': 'Antes de proponer, entendemos. Conocemos tus objetivos, audiencia, contenido y contexto, e identificamos brechas antes de que se conviertan en problemas.',
      's2.label': 'Diseñar',
      's2.text': 'Definimos el flujo de trabajo, el equipo y los plazos, y te contamos exactamente qué necesitamos de tu parte.',
      's3.label': 'Producir',
      's3.text': 'Hagámoslo realidad. Reunimos las habilidades adecuadas para redactar, diseñar, traducir, producir y desarrollar en cualquier idioma, formato y canal.',
      's4.label': 'Entregar y mejorar',
      's4.text': 'A tiempo y listo para usar. Después analizamos qué funcionó, desde tus comentarios hasta los resultados de la campaña, para que el próximo proyecto sea aún mejor.',

      /* --- video --- */
      'brand.title': 'La evolución de nuestra marca',
      'video.aria': 'Video de la evolución de la marca The Typesetter: una voz en off y texto en pantalla cuentan cómo creció la marca durante 20 años, desde su primer logo hasta la nueva identidad, y terminan con “Simplificamos la comunicación global”.',
      'video.cc': 'Subtítulos',
      'video.play': 'Reproducir video',
      'video.pause': 'Pausar video',
      'video.soundoff': 'Sonido desactivado',
      'video.soundon': 'Sonido activado',

      /* --- contacto --- */
      'contact.title': 'Contacto',
      'c.name': 'Nombre',
      'c.email': 'Correo electrónico',
      'c.phone': 'Teléfono',
      'c.company': 'Empresa',
      'c.message': 'Mensaje',
      'c.legend': 'Me interesa:<span class="sr-only"> (Obligatorio: elige al menos una opción)</span>',
      'chip.1': 'E-learning y video',
      'chip.2': 'Marketing e identidad',
      'chip.3': 'Accesibilidad digital',
      'chip.4': 'Contenido sin fronteras',
      'chip.other': 'Otro',
      'c.otherhint': 'Muestra un campo para especificar el servicio.',
      'c.which': '¿Qué servicio?',
      'c.send': 'Enviar',
      'form.sending': 'Enviando…',
      'form.sent': 'Enviado',
      'form.invalid': 'Completa tu nombre, un correo electrónico válido, un servicio y un mensaje.',
      'form.ok': 'Gracias, tu mensaje fue enviado.',
      'form.fail': 'No pudimos enviar tu mensaje. Inténtalo de nuevo o escríbenos directamente.',

      /* --- footer --- */
      'ft.offices': 'Nuestras oficinas',
      'ft.cba': 'Córdoba, Argentina<br>Nazaret 2887, piso 3, oficina 22',
      'ft.fl': 'Florida, Estados Unidos<br>255 Aragon Avenue, 2nd Floor<br>Coral Gables, 33134',
      'ft.contact': 'Escríbenos',
      'ft.quality': 'Nuestra política de calidad',
      'ft.qpdf': 'assets/politica-de-calidad-rev02.pdf',
      'ft.tuv': 'Certificación TÜV Rheinland — ISO 9001:2015, ISO 17100:2015',
      'ft.gptw': 'Great Place To Work — Certificación Argentina 2026',
      'ft.copy': '© 2026 The Typesetter. Todos los derechos reservados.'
    }
  };

  const KEY = 'tts-lang';
  const sw = document.getElementById('langSwitch');

  // inglés original (antes de que main.js toque el DOM)
  const original = new Map();
  const nodes = Array.from(document.querySelectorAll('[data-i18n], [data-i18n-attr]'));
  nodes.forEach(el => {
    const rec = { html: el.hasAttribute('data-i18n') ? el.innerHTML : null, attrs: {} };
    (el.dataset.i18nAttr || '').split(';').filter(Boolean).forEach(pair => {
      const [attr, key] = pair.split(':');
      rec.attrs[attr] = { key, value: el.getAttribute(attr) };
    });
    original.set(el, rec);
  });

  let lang = 'en';
  const t = (key, fallback) => {
    const d = TRANSLATIONS[lang];
    return d && key in d ? d[key] : fallback;
  };
  window.TTS = { t, get lang() { return lang; } };

  const apply = (next, initial) => {
    lang = next;
    const dict = TRANSLATIONS[lang] || {};
    nodes.forEach(el => {
      const rec = original.get(el);
      if (rec.html !== null) {
        const key = el.dataset.i18n;
        el.innerHTML = key in dict ? dict[key] : rec.html;
        // si el título del hero se estaba escribiendo, se muestra completo
        el.classList.remove('is-typing');
      }
      Object.entries(rec.attrs).forEach(([attr, { key, value }]) => {
        el.setAttribute(attr, key in dict ? dict[key] : value);
      });
    });
    document.documentElement.lang = lang;
    if (sw) {
      sw.dataset.lang = lang;
      sw.querySelectorAll('.lang-opt').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    }
    if (!initial) {
      document.dispatchEvent(new CustomEvent('tts:lang', { detail: lang }));
      // el largo de los textos cambia: main.js recalcula medidas y la línea
      window.dispatchEvent(new Event('resize'));
    }
  };

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved === 'es') apply('es', true);

  if (sw) {
    sw.addEventListener('click', (e) => {
      const btn = e.target.closest('.lang-opt');
      if (!btn || btn.dataset.lang === lang) return;
      apply(btn.dataset.lang);
      try { localStorage.setItem(KEY, btn.dataset.lang); } catch (err) {}
    });
  }
})();
