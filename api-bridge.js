const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbyegiOhhk_wqbvn6d-AmKuCJ97VuZCrQkVwe1G0Cc3l3lSB0b5mZadKN91DhOSxsA68/exec';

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
