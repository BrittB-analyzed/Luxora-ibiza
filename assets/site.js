document.addEventListener('DOMContentLoaded', function () {
  var MSG = document.documentElement.lang === 'en' ? 'Sending failed. Please call or WhatsApp us: +34 638 01 61 04' : 'Versturen lukte niet. Bel of app ons: +34 638 01 61 04';
  // cookiebanner (Consent Mode v2)
  var cb = document.getElementById('lx-cookie'), stored = null;
  try { stored = localStorage.getItem('lx_consent'); } catch (e) {}
  if (cb && !stored) cb.hidden = false;
  function setConsent(v) {
    try { localStorage.setItem('lx_consent', v); } catch (e) {}
    var g = v === 'granted' ? 'granted' : 'denied';
    if (typeof gtag === 'function') gtag('consent', 'update', { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g });
    window.dataLayer.push({ event: 'consent_update', consent: v });
    if (cb) cb.hidden = true;
  }
  document.querySelectorAll('[data-consent]').forEach(function (b) { b.addEventListener('click', function () { setConsent(b.getAttribute('data-consent')); }); });
  document.querySelectorAll('[data-cookie-settings]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); if (cb) cb.hidden = false; }); });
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
        if (d.ok) {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: 'form_submit_success', form_page: f.getAttribute('data-page') || location.pathname });
          location.href = document.documentElement.lang === 'en' ? '/thank-you/' : '/nl/bedankt/';
        }
        else { alert(MSG); if (btn) { btn.disabled = false; btn.style.opacity = ''; } }
      }).catch(function () { alert(MSG); if (btn) { btn.disabled = false; btn.style.opacity = ''; } });
    });
  });
});
