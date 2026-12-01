(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  $('#year').textContent = new Date().getFullYear();

  /* ---------- Contact section (driven by js/config.js) ---------- */
  (function contact() {
    var c = window.PORTFOLIO_CONFIG || {};
    var items = [
      ['email', 'Email', c.email && 'mailto:' + c.email, c.email],
      ['phone', 'Phone', c.phone && 'tel:' + c.phone.replace(/\s+/g, ''), c.phone],
      ['linkedin', 'LinkedIn', c.linkedin, ''],
      ['instagram', 'Instagram', c.instagram, ''],
      ['behance', 'Behance', c.behance, ''],
      ['cv', 'Download CV', c.cv, '']
    ].filter(function (i) { return i[2]; });
    if (!items.length) return;
    var ul = $('#contactList');
    items.forEach(function (i) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = i[2];
      if (/^https?:/i.test(i[2])) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.textContent = i[1];
      if (i[3]) { var s = document.createElement('small'); s.textContent = i[3]; a.appendChild(s); }
      li.appendChild(a); ul.appendChild(li);
    });
    $('#contact').hidden = false;
    $('#navContact').hidden = false;
  })();

  /* ---------- Nav highlight + scroll progress ---------- */
  var links = $$('.bar nav a');
  var targets = links.map(function (a) { return $(a.getAttribute('href')); });
  var navEl = $('.bar nav');
  var lastActive = null;

  function setActive() {
    var line = window.innerHeight * 0.35, current = null;
    targets.forEach(function (t) {
      if (t && t.getBoundingClientRect().top <= line) current = t.id;
    });
    if (current === lastActive) return;
    lastActive = current;
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + current;
      a.classList.toggle('active', on);
      if (on) {
        a.setAttribute('aria-current', 'true');
        navEl.scrollTo({ left: a.offsetLeft - navEl.clientWidth / 2 + a.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
      } else a.removeAttribute('aria-current');
    });
  }
  function setProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    document.documentElement.style.setProperty('--progress', max > 0 ? clamp(window.scrollY / max, 0, 1).toFixed(4) : 0);
  }

  /* ---------- Stitch dividers: draw when seen ---------- */
  var stitches = $$('.stitch');
  if ('IntersectionObserver' in window) {
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in-view'); sio.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    stitches.forEach(function (s) { sio.observe(s); });
  } else stitches.forEach(function (s) { s.classList.add('in-view'); });

  /* ---------- Scroll-driven 3D tilt (only for visible cards) ---------- */
  var cards = $$('.page');
  var visible = new Set();
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
      schedule();
    }, { rootMargin: '120px 0px' });
    cards.forEach(function (c) { cio.observe(c); });
  }
  var ticking = false;
  function tilt() {
    ticking = false;
    var vh = window.innerHeight, vw = window.innerWidth;
    visible.forEach(function (c) {
      var r = c.getBoundingClientRect();
      var off = clamp(((r.top + r.height / 2) - vh / 2) / (vh / 2), -1.2, 1.2);
      var side = vw > 900 ? ((r.left + r.width / 2) - vw / 2) / (vw / 2) : 0;
      c.style.setProperty('--sx', (off * -7).toFixed(2));
      c.style.setProperty('--sy', (side * -7).toFixed(2));
      c.style.setProperty('--lift', (-Math.abs(off) * 26).toFixed(1) + 'px');
    });
  }
  function schedule() { if (!reduce && !ticking) { ticking = true; requestAnimationFrame(tilt); } }
  function onScroll() { setActive(); setProgress(); schedule(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Pointer tilt + glare (mouse only) ---------- */
  if (canHover && !reduce) {
    cards.forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--px', ((0.5 - y) * 9).toFixed(2));
        c.style.setProperty('--py', ((x - 0.5) * 11).toFixed(2));
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        c.style.setProperty('--g', '1');
      });
      c.addEventListener('pointerleave', function () {
        c.style.setProperty('--px', 0); c.style.setProperty('--py', 0); c.style.setProperty('--g', '0');
      });
    });
  }

  /* ---------- Hero 3D stack: mouse, touch drag, Android tilt ---------- */
  var scene = $('#heroScene'), stack = $('#stack');
  function setStack(hx, hy) { stack.style.setProperty('--hx', hx.toFixed(2)); stack.style.setProperty('--hy', hy.toFixed(2)); }
  if (!reduce) {
    scene.addEventListener('pointermove', function (e) {
      var r = scene.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      setStack(clamp(-y * 18, -14, 14), clamp(x * 30, -22, 22));
    });
    scene.addEventListener('pointerleave', function () { setStack(0, 0); });
    if ('DeviceOrientationEvent' in window && !canHover && typeof DeviceOrientationEvent.requestPermission !== 'function') {
      var base = null;
      window.addEventListener('deviceorientation', function (e) {
        if (e.gamma == null || e.beta == null) return;
        if (!base) base = { b: e.beta, g: e.gamma };
        setStack(clamp((e.beta - base.b) * -0.5, -12, 12), clamp((e.gamma - base.g) * 0.8, -20, 20));
      }, { passive: true });
    }
  }

  /* ---------- Hero thread: a needle stitches a line across the hero ---------- */
  var thread = $('#thread'), lastW = 0, svgEl = null;
  function buildThread() {
    var w = Math.round(thread.clientWidth), h = Math.round(thread.clientHeight) || 90;
    if (!w || Math.abs(w - lastW) < 24) return;
    lastW = w;
    var pts = [];
    for (var x = 0; x <= w; x += 14) {
      var y = h / 2 + Math.sin(x / 70) * h * 0.2 + Math.sin(x / 190 + 1) * h * 0.1;
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    var d = 'M' + pts.join(' L');
    var dash = 'fill="none" stroke="var(--plum)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="11 9"';
    var needle = '<g transform="scale(1.25)"><path d="M-22 0 L22 0" stroke="#c9a24a" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="-17" cy="0" rx="4" ry="1.2" fill="none" stroke="#c9a24a" stroke-width="1.3"/>' +
      '<path d="M-19 0 C-28 -9 -34 4 -44 -2" fill="none" stroke="var(--plum)" stroke-width="1.6" stroke-linecap="round"/></g>';
    var svg;
    if (reduce) {
      svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none"><path d="' + d + '" ' + dash + ' opacity=".6"/></svg>';
    } else {
      var T = '9s';
      svg = '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="xMinYMid meet">' +
        '<defs><clipPath id="tclip"><rect x="0" y="0" width="0" height="' + h + '">' +
        '<animate attributeName="width" values="0;' + w + ';' + w + '" keyTimes="0;.9;1" dur="' + T + '" repeatCount="indefinite"/></rect></clipPath></defs>' +
        '<g clip-path="url(#tclip)"><path d="' + d + '" ' + dash + '/>' +
        '<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.88;.97;1" dur="' + T + '" repeatCount="indefinite"/></g>' +
        '<g>' + needle +
        '<animateMotion path="' + d + '" dur="' + T + '" repeatCount="indefinite" rotate="auto" keyPoints="0;1;1" keyTimes="0;.9;1" calcMode="linear"/>' +
        '<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;.88;.97;1" dur="' + T + '" repeatCount="indefinite"/></g></svg>';
    }
    thread.innerHTML = svg;
    svgEl = thread.firstChild;
  }
  buildThread();
  var rt;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(buildThread, 200); });
  if ('IntersectionObserver' in window && !reduce) {
    new IntersectionObserver(function (es) {
      if (!svgEl || !svgEl.pauseAnimations) return;
      if (es[0].isIntersecting) svgEl.unpauseAnimations(); else svgEl.pauseAnimations();
    }).observe(thread);
  }

  /* ---------- Lightbox: tap/click, arrows, Esc, swipe, focus trap ---------- */
  var gallery = [$('.l1 img')].concat($$('.page img'));
  var box = $('#lightbox'), big = $('img', box), count = $('.lb-count', box);
  var index = 0, opener = null;

  function show(i) {
    index = (i + gallery.length) % gallery.length;
    var g = gallery[index];
    big.src = g.getAttribute('data-full') || g.currentSrc || g.src;
    big.alt = g.alt;
    count.textContent = (index + 1) + ' / ' + gallery.length;
  }
  function open(i) {
    opener = document.activeElement; show(i);
    box.hidden = false; document.body.style.overflow = 'hidden';
    $('.lb-close', box).focus();
  }
  function close() {
    box.hidden = true; document.body.style.overflow = '';
    if (opener && opener.focus) opener.focus();
  }
  gallery.forEach(function (img, i) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('click', function () { open(i); });
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  $('.lb-close', box).addEventListener('click', close);
  $('.lb-prev', box).addEventListener('click', function () { show(index - 1); });
  $('.lb-next', box).addEventListener('click', function () { show(index + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) close(); });
  document.addEventListener('keydown', function (e) {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(index - 1);
    else if (e.key === 'ArrowRight') show(index + 1);
    else if (e.key === 'Tab') {
      var f = $$('button', box), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var tx = null;
  box.addEventListener('touchstart', function (e) { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 60) show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
