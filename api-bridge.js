const APP_VERSION = 'v93';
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
// 2. AUTO-KEMASKINI VERSI & MASA DEPLOY DI SEMUA SKRIN
// =========================================================================
(function() {
  function formatTarikhKemaskini(d) {
    var bulan = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];
    var hari = d.getDate();
    var bln = bulan[d.getMonth()];
    var thn = d.getFullYear();
    var jam = d.getHours();
    var min = d.getMinutes();
    var ampm = jam >= 12 ? 'PM' : 'AM';
    jam = jam % 12;
    jam = jam ? jam : 12;
    var jamStr = jam < 10 ? '0' + jam : '' + jam;
    var minStr = min < 10 ? '0' + min : '' + min;
    return hari + ' ' + bln + ' ' + thn + ' (' + jamStr + ':' + minStr + ' ' + ampm + ')';
  }

  function paparInfoVersi() {
    var d = new Date(document.lastModified);
    if (isNaN(d.getTime())) d = new Date();

    var teksVersi = APP_VERSION + ' • Kemaskini: ' + formatTarikhKemaskini(d);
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', paparInfoVersi);
  } else {
    paparInfoVersi();
  }
})();
