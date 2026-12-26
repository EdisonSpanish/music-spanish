/* Tests por bloques (Music): guarda el mejor resultado de cada bloque y pinta el medidor
   «X / 8 tests aprobados (≥ 90 %)» de la tarjeta #tests-bloques de la portada.
   Fuentes: mejor resultado propio (localStorage «music-bloques-mejor-v1»), el último intento guardado por el motor
   (localStorage «test-general-v1:music-bloque-XX-YY») y el historial de «My progress» (Progreso web) si el alumno entró con su correo. */
(function () {
  'use strict';
  var BLOQUES = ['01-05', '06-10', '11-15', '16-20', '21-25', '26-30', '31-35', '36-40'];
  var CLAVE = 'music-bloques-mejor-v1', APROB = 90;
  function leer() { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (e) { return {}; } }
  function anotar(b, pct) {
    if (BLOQUES.indexOf(b) < 0 || typeof pct !== 'number' || isNaN(pct)) return;
    var m = leer();
    if (m[b] == null || pct > m[b]) { m[b] = Math.round(pct * 10) / 10; try { localStorage.setItem(CLAVE, JSON.stringify(m)); } catch (e) {} }
  }
  function bloqueDeTema(t) { var m = /^test-bloque-(\d\d-\d\d)$/.exec(String(t || '')); return m ? m[1] : null; }

  /* página de un test por bloques */
  var pag = /^test-bloque-(\d\d-\d\d)\.html$/.exec(location.pathname.split('/').pop() || '');
  if (pag) {
    document.addEventListener('ejercicio:terminado', function (ev) {
      var d = ev.detail || {};
      if (d.total) anotar(pag[1], 100 * d.aciertos / d.total);
    });
  }

  /* portada */
  function mejoresLocales() {
    var m = leer(), out = {};
    BLOQUES.forEach(function (b) {
      if (typeof m[b] === 'number') out[b] = m[b];
      try {
        var s = JSON.parse(localStorage.getItem('test-general-v1:music-bloque-' + b) || 'null');
        if (s && s.terminado && s.items && s.items.length) {
          var pts = s.items.filter(function (x) { return x.primero; }).length, pct = 100 * pts / s.items.length;
          if (out[b] == null || pct > out[b]) out[b] = pct;
        }
      } catch (e) {}
    });
    return out;
  }
  function pintar(extra) {
    var caja = document.getElementById('tests-bloques');
    if (!caja) return;
    var m = mejoresLocales();
    Object.keys(extra || {}).forEach(function (b) { if (m[b] == null || extra[b] > m[b]) m[b] = extra[b]; });
    var aprob = 0;
    BLOQUES.forEach(function (b) { if (m[b] != null && m[b] >= APROB) aprob++; });
    var txt = caja.querySelector('[data-tests-medidor-txt]'), barra = caja.querySelector('[data-tests-medidor-barra]');
    if (txt) txt.textContent = aprob + ' / 8 tests aprobados (≥ 90 %)';
    if (barra) { barra.setAttribute('aria-valuenow', String(aprob)); var i = barra.querySelector('i'); if (i) i.style.width = (aprob / 8 * 100) + '%'; }
    caja.querySelectorAll('[data-bloque]').forEach(function (a) {
      var b = a.getAttribute('data-bloque'), v = m[b];
      var marca = a.querySelector('.tb-marca');
      if (marca) marca.remove();
      a.classList.remove('tb-aprobado', 'tb-intentado');
      if (v == null) return;
      marca = document.createElement('span');
      if (v >= APROB) { marca.className = 'tb-marca tb-ok'; marca.textContent = '✓'; marca.setAttribute('aria-label', 'Aprobado'); a.classList.add('tb-aprobado'); }
      else { marca.className = 'tb-marca tb-pct'; marca.textContent = (Math.round(v * 10) / 10).toLocaleString('es') + ' %'; marca.setAttribute('aria-label', 'Mejor resultado'); a.classList.add('tb-intentado'); }
      a.appendChild(marca);
    });
    caja.setAttribute('data-tests-aprobados', String(aprob));
  }
  function desdeProgreso() {
    var A = window.EdisonAcceso;
    if (!A || !A.historial || !A.alumno || !A.alumno()) return;
    A.historial().then(function (filas) {
      var extra = {};
      (filas || []).forEach(function (f) {
        if (f.sitio && f.sitio !== 'music') return;
        var b = bloqueDeTema(f.tema);
        if (!b) return;
        var pct = f.porcentaje != null && f.porcentaje !== '' ? Number(f.porcentaje) : (f.total ? 100 * f.aciertos / f.total : NaN);
        if (!isNaN(pct) && (extra[b] == null || pct > extra[b])) extra[b] = pct;
      });
      Object.keys(extra).forEach(function (b) { anotar(b, extra[b]); });
      pintar(extra);
    }).catch(function () {});
  }
  function iniciarPortada() {
    if (!document.getElementById('tests-bloques')) return;
    pintar();
    desdeProgreso();
  }
  document.addEventListener('acceso:contenido', iniciarPortada);
  document.addEventListener('DOMContentLoaded', iniciarPortada);
  if (document.readyState !== 'loading') iniciarPortada();
  window.addEventListener('storage', function (e) { if (!e.key || e.key === CLAVE || e.key.indexOf('test-general-v1:music-bloque-') === 0) pintar(); });
})();
