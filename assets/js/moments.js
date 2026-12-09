/* Moments: lọc ảnh, lightbox, form chia sẻ ảnh (lưu tạm trong trình duyệt) */
(function () {
  'use strict';
  var $ = KN.$, $$ = KN.$$;
  var CAT = { table: 'At the table', workshop: 'Workshops', behind: 'Behind the scenes', mine: 'Your moment' };

  /* ---------- Ảnh người dùng vừa chia sẻ ---------- */
  var wall = $('[data-wall]');
  var mine = KN.store.get('moments', []);
  if (wall && mine.length) {
    mine.slice().reverse().forEach(function (m, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'm in' + (i === mine.length - 1 && KN.store.get('just-shared') ? ' new' : '');
      b.dataset.cat = 'mine'; b.dataset.name = m.name; b.dataset.story = m.story || '';
      b.innerHTML = '<img alt=""><span class="cap"><b></b><span></span></span>';
      $('img', b).src = m.img; $('img', b).alt = 'Moment shared by ' + m.name;
      $('.cap b', b).textContent = m.name; $('.cap span', b).textContent = m.story || '';
      wall.insertBefore(b, wall.firstChild);
    });
    KN.store.set('just-shared', false);
  }

  /* ---------- Lọc ---------- */
  var tabs = $$('.wall-filters [data-filter]');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) { x.setAttribute('aria-selected', x === t); });
      $$('.m', wall).forEach(function (m) {
        var show = t.dataset.filter === 'all' || m.dataset.cat === t.dataset.filter || m.dataset.cat === 'mine';
        m.style.display = show ? '' : 'none';
      });
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox'), idx = 0, last = null;
  function visible() { return $$('.m', wall).filter(function (m) { return m.style.display !== 'none'; }); }
  function fill(i) {
    var list = visible(); idx = (i + list.length) % list.length; var m = list[idx];
    var im = $('img', m);
    $('[data-lb-img]', lb).src = im.src; $('[data-lb-img]', lb).alt = im.alt;
    $('[data-lb-name]', lb).textContent = m.dataset.name;
    $('[data-lb-story]', lb).textContent = m.dataset.story;
    $('[data-lb-cat]', lb).textContent = CAT[m.dataset.cat] || '';
  }
  function open(m) {
    last = m; fill(visible().indexOf(m));
    lb.hidden = false; requestAnimationFrame(function () { lb.classList.add('open'); });
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { $('.modal-close', lb).focus(); }, 50);
  }
  function close() {
    lb.classList.remove('open'); document.documentElement.style.overflow = '';
    setTimeout(function () { lb.hidden = true; }, 380); if (last) last.focus();
  }
  if (lb && wall) {
    wall.addEventListener('click', function (e) { var m = e.target.closest('.m'); if (m) open(m); });
    lb.addEventListener('click', function (e) {
      if (e.target === lb || e.target.closest('.modal-close')) close();
      if (e.target.closest('[data-lb-prev]')) fill(idx - 1);
      if (e.target.closest('[data-lb-next]')) fill(idx + 1);
    });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') fill(idx - 1);
      if (e.key === 'ArrowRight') fill(idx + 1);
    });
  }

  /* ---------- Form chia sẻ ---------- */
  var form = $('[data-share]'); if (!form) return;
  var drop = $('[data-drop]', form), input = $('input[type="file"]', form), dataUrl = null;
  var errPhoto = $('[data-err-photo]', form), err = $('[data-err]', form);
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('over'); }); });
  drop.addEventListener('drop', function (e) { if (e.dataTransfer.files[0]) handle(e.dataTransfer.files[0]); });
  input.addEventListener('change', function () { if (input.files[0]) handle(input.files[0]); });

  function handle(file) {
    errPhoto.textContent = '';
    if (!/^image\/(jpeg|png)$/.test(file.type)) { errPhoto.textContent = 'Please choose a JPG or PNG photo.'; return; }
    if (file.size > 100 * 1024 * 1024) { errPhoto.textContent = 'That photo is over 100 MB.'; return; }
    var r = new FileReader();
    r.onload = function () {
      var im = new Image();
      im.onload = function () { // thu nhỏ để lưu tạm trong sessionStorage
        var s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        dataUrl = c.toDataURL('image/jpeg', 0.8);
        drop.classList.add('has-file');
        var p = $('.preview', drop) || document.createElement('img');
        p.className = 'preview'; p.alt = 'Preview of your photo'; p.src = dataUrl;
        drop.insertBefore(p, drop.firstChild);
        $('.t1', drop).lastChild.textContent = file.name;
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name, consent = form.elements.consent, msgs = [];
    if (!dataUrl) { errPhoto.textContent = 'Add a photo first.'; msgs.push(drop); }
    name.classList.toggle('is-invalid', !name.value.trim()); if (!name.value.trim()) msgs.push(name);
    if (!consent.checked) msgs.push(consent);
    err.textContent = msgs.length ? 'Please add a photo, your name and tick the consent box.' : '';
    if (msgs.length) { (msgs[0] === drop ? input : msgs[0]).focus(); return; }
    var btn = $('button[type="submit"]', form); btn.classList.add('is-loading');
    var list = KN.store.get('moments', []);
    list.push({ name: name.value.trim(), story: form.elements.story.value.trim(), img: dataUrl });
    try { KN.store.set('moments', list.slice(-3)); } catch (x) {}
    KN.store.set('just-shared', true);
    setTimeout(function () { KN.go('moments-thanks.html'); }, 700);
  });
  form.addEventListener('input', function (e) { e.target.classList && e.target.classList.remove('is-invalid'); err.textContent = ''; });
})();
