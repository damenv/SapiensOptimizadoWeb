/* Hub Blindaje BJJ: reproduce los videos dentro de la página y salta al minuto de cada ejercicio. */
(function () {
  var players = {};

  function embed(player, start) {
    var id = player.getAttribute('data-video');
    var src = 'https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1' + (start ? '&start=' + start : '');
    var iframe = player.querySelector('iframe');
    if (!iframe) {
      iframe = document.createElement('iframe');
      iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
      iframe.setAttribute('allowfullscreen', '');
      iframe.title = player.querySelector('.player__caption').textContent.trim();
      var poster = player.querySelector('.player__poster');
      if (poster) poster.remove();
      player.appendChild(iframe);
    }
    iframe.src = src;
  }

  document.querySelectorAll('.js-player').forEach(function (player) {
    var id = player.getAttribute('data-video');
    players[id] = player;
    var poster = player.querySelector('.player__poster');
    poster.style.backgroundImage = 'url("https://i.ytimg.com/vi/' + id + '/hqdefault.jpg")';
    poster.addEventListener('click', function (e) {
      e.preventDefault();
      embed(player, 0);
    });
  });

  document.querySelectorAll('.js-seek').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var player = players[link.getAttribute('data-video')];
      if (!player) return; // sin reproductor: el link abre YouTube en ese minuto
      e.preventDefault();
      embed(player, parseInt(link.getAttribute('data-t'), 10) || 0);
      player.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });
})();

/* Pesas · Core: muestra el video de cada ejercicio dentro de su tarjeta. */
(function () {
  document.querySelectorAll('.js-toggle-video').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var box = btn.closest('.core-ex').querySelector('.core-ex__video');
      if (!box) return;
      e.preventDefault();
      var open = box.hidden;
      if (open && !box.querySelector('iframe')) {
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + btn.getAttribute('data-video') + '?autoplay=1&rel=0&playsinline=1' + (+btn.getAttribute('data-start') ? '&start=' + btn.getAttribute('data-start') : '');
        var nm = btn.closest('.core-ex').querySelector('.ex__name'); f.title = (nm.lastElementChild || nm).textContent.trim();
        f.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
        f.setAttribute('allowfullscreen', '');
        box.appendChild(f);
      }
      if (!open) { var fr = box.querySelector('iframe'); if (fr) fr.remove(); }
      box.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? '✕ Cerrar video' : '▶ Ver video';
    });
  });
})();

/* Pesas · Core: muestra solo los ejercicios del día elegido. */
(function () {
  var wrap = document.querySelector('.js-day-panels');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.day-tab'));
  if (!wrap || !tabs.length) return;
  wrap.classList.add('is-tabs');

  function closeVideos(panel) {
    panel.querySelectorAll('.core-ex__video').forEach(function (box) {
      var f = box.querySelector('iframe'); if (f) f.remove();
      box.hidden = true;
    });
    panel.querySelectorAll('.js-toggle-video').forEach(function (b) {
      b.setAttribute('aria-expanded', 'false'); b.textContent = '▶ Ver video';
    });
  }

  function select(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (!on) closeVideos(panel);
      panel.hidden = !on;
    });
    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function (e) {
      e.preventDefault();
      select(tab);
      if (history.replaceState) history.replaceState(null, '', tab.getAttribute('href'));
    });
    tab.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (j === null) return;
      e.preventDefault();
      select(tabs[(j + tabs.length) % tabs.length], true);
    });
  });

  function fromHash() {
    return tabs.filter(function (t) { return t.getAttribute('href') === location.hash; })[0];
  }
  select(fromHash() || tabs[0]);
  window.addEventListener('hashchange', function () { var t = fromHash(); if (t) select(t); });
})();
