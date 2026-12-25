/* Workshop Respiración y Movilidad — comportamiento de la landing */
(function () {
  // ---- Configuración ----
  var SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxCkLPZDt8bm1zuAy7paKEUu8Uzn3jPsvyX4_REpR9ThXZfDEEh-GEOd2nAw0jaGH5rcQ/exec';
  var WHATSAPP = '50234981148';
  var FIN_PREVENTA = new Date('2026-12-05T00:00:00-06:00'); // la preventa vale hasta el viernes 4 de dic
  var PRECIOS = {
    preventa: { individual: 'Q225', pareja: 'Q410' },
    general: { individual: 'Q275', pareja: 'Q505' }
  };

  var esPreventa = new Date() < FIN_PREVENTA;
  var precios = esPreventa ? PRECIOS.preventa : PRECIOS.general;

  // ---- Precios: después de la preventa se actualizan solos ----
  function setText(key, text) {
    document.querySelectorAll('[data-precio="' + key + '"]').forEach(function (el) { el.textContent = text; });
  }
  setText('op-individual', 'Individual · ' + precios.individual);
  setText('op-pareja', 'En pareja · ' + precios.pareja);
  if (!esPreventa) {
    setText('nota', 'Q275 por persona · Solo 20 cupos');
    setText('etiqueta', 'Precio por persona');
    setText('monto', 'Q275');
    setText('detalle', 'En pareja: Q505 por las 2 personas.');
    setText('cierre', 'Q275 por persona · Q505 en pareja.');
  }

  // ---- Año del footer ----
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // ---- Formulario ----
  var form = document.getElementById('form-inscripcion');
  if (form) {
    var btn = document.getElementById('btn-enviar');
    var estado = document.getElementById('estado');
    var linkWa = document.getElementById('link-wa');

    function marcar(id, malo) {
      var input = document.getElementById('f-' + id);
      var error = document.getElementById('e-' + id);
      input.setAttribute('aria-invalid', malo ? 'true' : 'false');
      if (error) error.hidden = !malo;
      return malo;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      var nombre = String(d.get('nombre') || '').trim();
      var whatsapp = String(d.get('whatsapp') || '').trim();
      var correo = String(d.get('correo') || '').trim();
      var lesion = String(d.get('lesion') || '').trim();
      var opcion = d.get('opcion') === 'pareja' ? 'pareja' : 'individual';

      var errNombre = marcar('nombre', nombre.length < 2);
      var errWa = marcar('whatsapp', whatsapp.replace(/\D/g, '').length < 8);
      if (errNombre || errWa) {
        (errNombre ? document.getElementById('f-nombre') : document.getElementById('f-whatsapp')).focus();
        return;
      }

      // 1. Guardar en el Google Sheet (en segundo plano)
      var body = new URLSearchParams({
        nombre: nombre, whatsapp: whatsapp, correo: correo, lesion: lesion,
        opcion: opcion, website: String(d.get('website') || '')
      });
      try {
        fetch(SCRIPT_URL, { method: 'POST', mode: 'no-cors', body: body, keepalive: true }).catch(function () {});
      } catch (err) { /* si falla, igual sigue por WhatsApp */ }

      // 2. Abrir WhatsApp con el mensaje listo
      var lineas = [
        'Hola David, quiero inscribirme al Workshop de Respiración y Movilidad del domingo 6 de diciembre.',
        '',
        'Nombre: ' + nombre,
        'WhatsApp: ' + whatsapp
      ];
      if (correo) lineas.push('Correo: ' + correo);
      lineas.push('Opción: ' + (opcion === 'pareja' ? 'En pareja · ' + precios.pareja : 'Individual · ' + precios.individual));
      if (lesion) lineas.push('Lesión o molestia: ' + lesion);
      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lineas.join('\n'));

      linkWa.href = url;
      estado.hidden = false;
      btn.disabled = true;
      btn.textContent = 'Enviado ✦';

      var ventana = window.open(url, '_blank');
      if (ventana) { try { ventana.opener = null; } catch (err) {} }
      else window.location.href = url;
    });
  }

  // ---- Aparición suave de las secciones al hacer scroll ----
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
