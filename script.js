/* The Field Journal — progressive enhancement.
   Everything here is an enhancement: the page reads fully without this file. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isArabic = (document.documentElement.lang || '').toLowerCase().indexOf('ar') === 0;

  /* ── Scroll progress hairline ── */
  var bar = document.getElementById('progressBar');
  var progressEl = bar ? bar.parentElement : null;
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      if (bar) bar.style.transform = 'scaleX(' + ratio + ')';
      if (progressEl) progressEl.setAttribute('aria-valuenow', Math.round(ratio * 100));
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── Reveal on enter (never hides content when motion is reduced) ── */
  var revealEls = document.querySelectorAll('.reveal, .margin-note');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ── Active chapter tracking (nav, rail, sheet) ── */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[id]'));
  var navLinks = document.querySelectorAll('.chapter-nav a, .rail a, .sheet__list a');
  var railLinks = document.querySelectorAll('.rail a');
  var sheetHere = document.getElementById('sheetHere');
  var names = {
    intro: '01 Introduction', origin: '02 Origin', mindset: '03 Mindset',
    work: '04 Selected Work', craft: '05 Craft', beyond: '06 Beyond the Code',
    next: '07 Next Chapter'
  };
  var namesAr = {
    intro: '01 الافتتاحية', origin: '02 البداية', mindset: '03 العقلية',
    work: '04 أعمال مختارة', craft: '05 الحرفية', beyond: '06 ما وراء الكود',
    next: '07 الخطوة القادمة'
  };
  if (isArabic) names = namesAr;
  var herePrefix = isArabic ? 'أنت الآن في · ' : "You're here · ";
  var currentId = '';

  function setActive(id) {
    if (id === currentId) return;
    currentId = id;
    navLinks.forEach(function (a) {
      var match = a.getAttribute('href') === '#' + id;
      if (match) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    var reached = false;
    railLinks.forEach(function (a) {
      var isCurrent = a.getAttribute('data-rail') === id;
      if (isCurrent) { reached = true; a.classList.remove('visited'); }
      else if (!reached) a.classList.add('visited');
      else a.classList.remove('visited');
    });
    if (sheetHere) sheetHere.textContent = herePrefix + (names[id] || id);
  }

  var sectionTicking = false;
  function trackSection() {
    if (sectionTicking) return;
    sectionTicking = true;
    requestAnimationFrame(function () {
      var probe = window.scrollY + window.innerHeight * 0.35;
      var active = sections[0];
      sections.forEach(function (s) {
        if (s.offsetTop <= probe) active = s;
      });
      if (active) setActive(active.id);
      sectionTicking = false;
    });
  }
  window.addEventListener('scroll', trackSection, { passive: true });
  trackSection();

  /* ── Mobile chapter sheet: focus trap, Escape, close on navigate ── */
  var btn = document.getElementById('menuBtn');
  var sheet = document.getElementById('chapterSheet');
  var lastFocus = null;
  var openLabel = btn ? (btn.getAttribute('data-label-open') || 'Open chapter menu') : 'Open chapter menu';
  var closeLabel = btn ? (btn.getAttribute('data-label-close') || 'Close chapter menu') : 'Close chapter menu';

  function openSheet() {
    lastFocus = document.activeElement;
    sheet.hidden = false;
    sheet.classList.add('open');
    void sheet.offsetHeight; // flush styles so the sheet is focusable before we move focus
    btn.setAttribute('aria-expanded', 'true');
    btn.setAttribute('aria-label', closeLabel);
    document.body.style.overflow = 'hidden';
    var first = sheet.querySelector('a');
    if (first) first.focus();
  }

  function closeSheet() {
    sheet.classList.remove('open');
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', openLabel);
    document.body.style.overflow = '';
    window.setTimeout(function () { sheet.hidden = true; }, reduceMotion ? 0 : 350);
    var target = (lastFocus && lastFocus !== document.body) ? lastFocus : btn;
    if (target && target.focus) target.focus();
  }

  if (btn && sheet) {
    btn.addEventListener('click', function () {
      if (btn.getAttribute('aria-expanded') === 'true') closeSheet();
      else openSheet();
    });

    sheet.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeSheet();
    });

    document.addEventListener('keydown', function (e) {
      if (btn.getAttribute('aria-expanded') !== 'true') return;
      if (e.key === 'Escape') { closeSheet(); return; }
      if (e.key !== 'Tab') return;
      var focusables = sheet.querySelectorAll('a, button');
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024 && btn.getAttribute('aria-expanded') === 'true') closeSheet();
    });
  }

  /* ── Close the loop on deep links: mark hash changes as navigation ── */
  window.addEventListener('hashchange', function () {
    var id = location.hash.slice(1);
    if (id && names[id]) setActive(id);
  });
})();
