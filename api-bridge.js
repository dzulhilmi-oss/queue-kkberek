// Pilihan: ubah nombor ini jika mahu semak sama ada GitHub Pages sudah siap rebuild (biarkan "" jika mahu guna versi GAS sahaja)
var VERSI_UI_GITHUB = "";

const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbyegiOhhk_wqbvn6d-AmKuCJ97VuZCrQkVwe1G0Cc3l3lSB0b5mZadKN91DhOSxsA68/exec';

// =========================================================================
// 1. JAMBATAN API GOOGLE APPS SCRIPT
// =========================================================================
(function() {
  if (window.google && window.google.script && window.google.script.run) return;

  function createRunner(successFn, failureFn) {
    return new Proxy({}, {
      get: function(target, prop) {
        if (prop === 'withSuccessHandler') {
          return function(fn) { return createRunner(fn, failureFn); };
        }
        if (prop === 'withFailureHandler') {
          return function(fn) { return createRunner(successFn, fn); };
        }
        return function() {
          const args = Array.prototype.slice.call(arguments);
          fetch(GAS_API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ fn: prop, args: args }),
            redirect: 'follow'
          })
          .then(function(res) { return res.json(); })
          .then(function(payload) {
            if (payload && payload.ok) {
              if (typeof successFn === 'function') successFn(payload.result);
            } else {
              const err = new Error((payload && payload.message) || 'Ralat server');
              if (typeof failureFn === 'function') failureFn(err);
            }
          })
          .catch(function(err) {
            if (typeof failureFn === 'function') failureFn(err);
          });
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = { run: createRunner(null, null) };
})();

// =========================================================================
// 2. MUAT VERSI SISTEM (GAS + PILIHAN TAG UI GITHUB)
// =========================================================================
function muatVersiSistem() {
  // Jika halaman belum ada elemen .versi-sistem-badge, wujudkan automatik di bawah footer sedia ada
  if (document.querySelectorAll('.versi-sistem-badge').length === 0) {
    document.querySelectorAll('.login-footer, .portal-footer, .watermark-footer').forEach(function(ft) {
      var badgeWrap = document.createElement('div');
      badgeWrap.className = 'versi-sistem-badge';
      badgeWrap.style.marginTop = '8px';
      badgeWrap.style.textTransform = 'none';
      badgeWrap.style.letterSpacing = '0.3px';
      ft.appendChild(badgeWrap);
    });
  }

  google.script.run
    .withSuccessHandler(function(info) {
      if (!info) return;
      var tagUI = VERSI_UI_GITHUB ? (" • " + VERSI_UI_GITHUB) : "";
      var teks = "⚙️ " + (info.versi || "-") + tagUI + " • Kemas kini: " + (info.tarikh || "-");

      document.querySelectorAll('.versi-sistem-badge').forEach(function(el) {
        el.innerHTML = '<span style="background: rgba(255,255,255,0.85); border: 1px solid #cbd5e1; padding: 3px 10px; border-radius: 20px; display: inline-block; color: #475569; font-size: 11px; font-weight: 700;">' + teks + '</span>';
      });

      var tvBadge = document.querySelector('.version-badge');
      if (tvBadge) {
        tvBadge.innerText = teks + ' • KK BEREK';
      }
    })
    .dapatkanVersiSistem();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', muatVersiSistem);
} else {
  muatVersiSistem();
}
