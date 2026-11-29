document.addEventListener('DOMContentLoaded', function () {
  var MSG = document.documentElement.lang === 'en' ? 'Sending failed. Please call or WhatsApp us: +34 638 01 61 04' : 'Versturen lukte niet. Bel of app ons: +34 638 01 61 04';
  // headervideo: start ook als de browser autoplay eerst tegenhoudt
  document.querySelectorAll('video[autoplay]').forEach(function (v) {
    v.muted = true; v.playsInline = true;
    var go = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    go(); v.addEventListener('canplay', go, { once: true });
    ['touchstart', 'scroll', 'click'].forEach(function (ev) { window.addEventListener(ev, go, { once: true, passive: true }); });
  });
  // zonder/met licht
  document.querySelectorAll('[data-slider]').forEach(function (r) {
    var box = r.parentElement, img = box.querySelector('[data-slider-img]'), line = box.querySelector('[data-slider-line]');
    r.addEventListener('input', function () { var v = r.value; if (img) img.style.clipPath = 'inset(0 ' + (100 - v) + '% 0 0)'; if (line) line.style.left = v + '%'; });
  });
  // calculator
  var s = { pad: 20, boom: 4, gevel: 15, zwembad: 1 };
  function res() { var n = Math.ceil(s.pad / 2.5) + s.boom * 2 + Math.ceil(s.gevel / 3) + s.zwembad * 3; return n === 0 ? '0' : n + '–' + Math.ceil(n * 1.2); }
  function upd() {
    Object.keys(s).forEach(function (k) { document.querySelectorAll('[data-val="' + k + '"]').forEach(function (o) { o.textContent = s[k]; }); });
    var r = res(); document.querySelectorAll('[data-result]').forEach(function (e) { e.textContent = r; });
    document.querySelectorAll('input[name="berekening"]').forEach(function (i) { i.value = r + ' (pad/path ' + s.pad + ' m, bomen/trees ' + s.boom + ', gevel/facade ' + s.gevel + ' m, zwembad/pool ' + s.zwembad + ')'; });
  }
  document.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function () { var k = b.getAttribute('data-step'); s[k] = Math.max(0, s[k] + Number(b.getAttribute('data-d'))); upd(); });
  });
  if (document.querySelector('[data-result]')) upd();
  // voorbeeld-lichtplan
  var plan = document.querySelector('[data-plan]');
  document.querySelectorAll('[data-open-plan]').forEach(function (b) { b.addEventListener('click', function () { plan.hidden = false; document.body.style.overflow = 'hidden'; }); });
  document.querySelectorAll('[data-close-plan]').forEach(function (b) { b.addEventListener('click', function () { plan.hidden = true; document.body.style.overflow = ''; }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && plan && !plan.hidden) { plan.hidden = true; document.body.style.overflow = ''; } });
  // formulieren
  document.querySelectorAll('form[data-ajax]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = f.querySelector('[type=submit]'); if (btn) { btn.disabled = true; btn.style.opacity = '.6'; }
      fetch(f.action, { method: 'POST', body: new FormData(f) }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) { var wrap = f.closest('[data-form-wrap]'); wrap.hidden = true; wrap.parentElement.querySelector('[data-sent]').hidden = false; }
        else { alert(MSG); if (btn) { btn.disabled = false; btn.style.opacity = ''; } }
      }).catch(function () { alert(MSG); if (btn) { btn.disabled = false; btn.style.opacity = ''; } });
    });
  });
});
