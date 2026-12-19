(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* footer year */
  $('#year').textContent = new Date().getFullYear();

  /* nav: scrolled state, mobile toggle, active link */
  const nav = $('#nav');
  const links = $('#navLinks');
  const toggle = $('#navToggle');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('a', links).forEach(a => a.addEventListener('click', () => links.classList.remove('is-open')));

  const sections = $$('main section[id]');
  const navAnchors = $$('a', links);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      navAnchors.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  sections.forEach(s => spy.observe(s));

  /* reveal on scroll */
  const reveal = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); reveal.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => reveal.observe(el));

  /* animated counters */
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const counters = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      counters.unobserve(el);
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      if (reduce) { el.textContent = target + suffix; return; }
      const start = performance.now();
      const dur = 1400;
      const tick = now => {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('.stat__num[data-count]').forEach(el => counters.observe(el));

  /* project filters */
  const filters = $$('.filter');
  const cards = $$('#projectGrid .card');
  filters.forEach(btn => btn.addEventListener('click', () => {
    filters.forEach(b => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    cards.forEach(c => {
      const show = f === 'all' || c.dataset.cat === f;
      c.classList.toggle('is-hidden', !show);
      if (show) c.classList.add('is-in');
    });
  }));

  /* modal */
  const modal = $('#modal');
  const mMedia = $('#modalMedia');
  const mKicker = $('#modalKicker');
  const mTitle = $('#modalTitle');
  const mContent = $('#modalContent');
  const mChips = $('#modalChips');
  let lastFocus = null;

  function openCard(card) {
    const media = $('.card__media', card);
    mMedia.innerHTML = media.innerHTML;
    mMedia.className = 'modal__media' +
      (media.classList.contains('card__media--light') ? ' is-light' : '') +
      (media.classList.contains('card__media--pair') ? ' is-pair' : '') +
      (media.classList.contains('card__media--gen') ? ' is-gen' : '');
    mKicker.textContent = $('.card__kicker', card).textContent;
    mTitle.textContent = $('h3', card).textContent;
    const full = $('.card__full', card);
    const summary = $('.card__body > p', card);
    mContent.innerHTML = '<p>' + summary.innerHTML + '</p>' + full.innerHTML;
    mChips.innerHTML = $('.chips', card).innerHTML;
    lastFocus = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    $('.modal__close').focus();
  }
  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocus) lastFocus.focus();
  }
  cards.forEach(card => {
    card.addEventListener('click', e => { if (!e.target.closest('a')) openCard(card); });
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(card); } });
  });
  $$('[data-close]', modal).forEach(el => el.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal(); });
})();
