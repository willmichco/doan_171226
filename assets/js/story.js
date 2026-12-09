/* Trang Story: form liên hệ (demo, không gửi đi đâu) */
(function () {
  'use strict';
  var f = KN.$('[data-contact]'); if (!f) return;
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    ['name', 'email', 'msg'].forEach(function (n) {
      var el = f.elements[n], ok = el.value.trim() && (n !== 'email' || EMAIL.test(el.value.trim()));
      el.classList.toggle('is-invalid', !ok); if (!ok) bad.push(el);
    });
    var err = KN.$('[data-err]', f);
    if (bad.length) { err.textContent = 'Please fill in your name, a valid email and a message.'; bad[0].focus(); return; }
    err.textContent = '';
    var btn = KN.$('button[type="submit"]', f); btn.classList.add('is-loading');
    setTimeout(function () { btn.classList.remove('is-loading'); f.reset(); KN.toast('Thank you! We will write back within a day.'); }, 900);
  });
  f.addEventListener('input', function (e) { e.target.classList.remove('is-invalid'); });
})();
