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
// 2. TARIK VERSI & TARIKH KEMASKINI MANUAL DARI GAS (CODE.GS)
// =========================================================================
(function() {
  function lukisFooter(info) {
    if (!info || !info.version) return;
    var teksVersi = info.version + ' • Kemaskini: ' + (info.updated || '-');
    var htmlFooter = '<span style="text-transform:none;">DEVELOPED BY DZULHILMI.KAMARULZAMAN (RPh 14461)</span><br>'
      + '<span style="display:inline-block; margin-top:3px; font-weight:700; opacity:0.85; text-transform:none; letter-spacing:0.4px;">'
      + teksVersi + '</span>';

    var footers = document.querySelectorAll('.login-footer, .portal-footer, .watermark-footer');
    for (var i = 0; i < footers.length; i++) {
      footers[i].innerHTML = htmlFooter;
    }

    var tvBadge = document.querySelector('.version-badge');
    if (tvBadge) {
      tvBadge.innerText = teksVersi + ' • KK BEREK';
    }
  }

  function muatInfoVersiDariGAS() {
    // Papar versi terakhir dari cache dahulu supaya nampak serta-merta
    try {
      var cached = localStorage.getItem('kkberek_app_version');
      if (cached) lukisFooter(JSON.parse(cached));
    } catch (e) {}

    // Tarik versi terbaharu secara langsung dari Code.gs
    try {
      google.script.run
        .withSuccessHandler(function(info) {
          if (info && info.version) {
            lukisFooter(info);
            try { localStorage.setItem('kkberek_app_version', JSON.stringify(info)); } catch (e) {}
          }
        })
        .getAppVersion();
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', muatInfoVersiDariGAS);
  } else {
    muatInfoVersiDariGAS();
  }
})();
