document.addEventListener('DOMContentLoaded', function () {
  var LANG = document.documentElement.lang;
  var MSG = LANG === 'en' ? 'Sending failed. Please call or WhatsApp us: +34 638 01 61 04' : LANG === 'es' ? 'No se ha podido enviar. Llámanos o envía un WhatsApp: +34 638 01 61 04' : 'Versturen lukte niet. Bel of app ons: +34 638 01 61 04';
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
  // voorbeeld-lichtplan
  var plan = document.querySelector('[data-plan]');
  document.querySelectorAll('[data-open-plan]').forEach(function (b) { b.addEventListener('click', function () { plan.hidden = false; document.body.style.overflow = 'hidden'; }); });
  document.querySelectorAll('[data-close-plan]').forEach(function (b) { b.addEventListener('click', function () { plan.hidden = true; document.body.style.overflow = ''; }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && plan && !plan.hidden) { plan.hidden = true; document.body.style.overflow = ''; } });
  // lichtplan vergroten
  var EN = document.documentElement.lang !== 'nl';
  var zb = null;
  function closeZoom() { if (zb) { zb.remove(); zb = null; if (!plan || plan.hidden) document.body.style.overflow = ''; } }
  document.querySelectorAll('img[data-zoom]').forEach(function (img) {
    img.style.cursor = 'zoom-in'; img.tabIndex = 0; img.setAttribute('role', 'button');
    img.setAttribute('aria-label', img.alt + (EN ? ': click to enlarge' : ': klik om te vergroten'));
    function open() {
      closeZoom();
      zb = document.createElement('div'); zb.className = 'lx-zoom';
      zb.setAttribute('role', 'dialog'); zb.setAttribute('aria-modal', 'true'); zb.setAttribute('aria-label', img.alt);
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'lx-zoom-close'; btn.textContent = EN ? 'CLOSE ✕' : 'SLUITEN ✕';
      var big = document.createElement('img'); big.src = img.currentSrc || img.src; big.alt = img.alt;
      btn.addEventListener('click', closeZoom); big.addEventListener('click', closeZoom);
      zb.appendChild(btn); zb.appendChild(big); document.body.appendChild(zb);
      document.body.style.overflow = 'hidden'; btn.focus();
    }
    img.addEventListener('click', open);
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && zb) { e.stopImmediatePropagation(); closeZoom(); } }, true);
  // formulieren
  document.querySelectorAll('form[data-ajax]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = f.querySelector('[type=submit]'); if (btn) { btn.disabled = true; btn.style.opacity = '.6'; }
      fetch(f.action, { method: 'POST', body: new FormData(f) }).then(function (r) { return r.json(); }).then(function (d) {
        if (d.ok) {
          window.dataLayer = window.dataLayer || [];
          window.dataLayer.push({ event: 'form_submit_success', form_page: f.getAttribute('data-page') || location.pathname });
          if (LANG === 'es') { var w = f.closest('[data-form-wrap]'), ok = w && w.parentElement.querySelector('[data-sent]'); if (w && ok) { w.hidden = true; ok.hidden = false; return; } }
          location.href = LANG === 'nl' ? '/nl/bedankt/' : '/thank-you/';
        }
        else { alert(MSG); if (btn) { btn.disabled = false; btn.style.opacity = ''; } }
      }).catch(function () { alert(MSG); if (btn) { btn.disabled = false; btn.style.opacity = ''; } });
    });
  });
});
