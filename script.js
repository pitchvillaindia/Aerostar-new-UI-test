/* Aerostar Edge: shared by the landing page and the universities page */
(() => {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header: shadow once the page moves, Explore menu, mobile drawer */
  const head = $('.head'), explore = $('.explore'), exploreBtn = $('.explore > button'), menu = $('#menu');
  const burger = $('.burger'), drawer = $('#drawer');
  const setMenu = open => { menu.hidden = !open; exploreBtn.setAttribute('aria-expanded', open); };
  const setDrawer = open => { drawer.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
  const onScroll = () => head.classList.toggle('stuck', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  exploreBtn.addEventListener('click', () => setMenu(menu.hidden));
  burger.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
  document.addEventListener('click', e => { if (!explore.contains(e.target)) setMenu(false); if (!head.contains(e.target)) setDrawer(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (!menu.hidden) { setMenu(false); exploreBtn.focus(); }
    if (drawer.classList.contains('open')) { setDrawer(false); burger.focus(); }
  });
  matchMedia('(min-width:1200px)').addEventListener('change', () => { setMenu(false); setDrawer(false); });
  $$('a[href="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }));
  $$('.search').forEach(f => f.addEventListener('submit', e => { const i = $('input', f); if (!i.value.trim()) { e.preventDefault(); i.focus(); } }));

  /* Banners: they move only when the visitor swipes or taps */
  const track = $('.track');
  if (track) {
  const slides = $$('.slide'), dots = $$('.dot');
  let now = 0;
  const show = i => track.scrollTo({ left: slides[(i + slides.length) % slides.length].offsetLeft - slides[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' });
  const mark = () => {
    now = Math.round(track.scrollLeft / (slides[1].offsetLeft - slides[0].offsetLeft));
    dots.forEach((d, i) => d.setAttribute('aria-current', i === now));
    slides.forEach((s, i) => { s.inert = i !== now; });
  };
  dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
  $('.prev').addEventListener('click', () => show(now - 1));
  $('.next').addEventListener('click', () => show(now + 1));
  track.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true });
  addEventListener('resize', () => { track.scrollLeft = slides[now].offsetLeft - slides[0].offsetLeft; });
  mark();
  }

  /* Job goals: names, links and photos come from the course list further down the page */
  const COURSE = Object.fromEntries($$('.course').map(c => [c.id, { name: $('strong span', c).textContent, level: $('.level', c).textContent.split(',')[0], href: $('a', c).href, src: $('img', c).src }]));
  const PATHS = {
    cabin: ['cabin-crew', 'professional-grooming', 'english-communication', 'interview-preparation'],
    airport: ['airport-ground-staff', 'airport-management', 'english-communication', 'interview-preparation'],
    digital: ['digital-marketing', 'ai-for-all', 'english-communication', 'interview-preparation'],
    any: ['ai-for-all', 'english-communication', 'personality-development', 'interview-preparation']
  };
  const tabs = $$('.tabs button'), climb = $('.climb'), cards = $$('.climb li');
  const pick = tab => {
    tabs.forEach(t => { t.setAttribute('aria-selected', t === tab); t.tabIndex = t === tab ? 0 : -1; });
    $('#path').setAttribute('aria-labelledby', tab.id);
    PATHS[tab.dataset.goal].forEach((id, i) => {
      const c = COURSE[id], li = cards[i];
      $('a', li).href = c.href; $('img', li).src = c.src; $('strong', li).textContent = `${i + 1}. ${c.name}`; $('.meta', li).textContent = c.level;
    });
    climb.classList.remove('swap'); void climb.offsetWidth; climb.classList.add('swap');
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault(); const n = tabs[(i + step + tabs.length) % tabs.length]; n.focus(); pick(n);
    });
  });

  /* Courses: filter, and keep a varied grid for any number of cards */
  const LAYOUT = { 2: [7, 5], 3: [4, 4, 4], 4: [7, 5, 5, 7], 9: [7, 5, 4, 4, 4, 5, 7, 6, 6] };
  const filters = $$('.filters button'), courses = $$('.course');
  const filter = btn => {
    const kind = btn.textContent.trim();
    filters.forEach(f => f.setAttribute('aria-pressed', f === btn));
    const on = courses.filter(c => { c.hidden = kind !== 'All' && c.dataset.kind !== kind; return !c.hidden; });
    on.forEach((c, i) => { c.style.setProperty('--w', (LAYOUT[on.length] || [])[i] || 4); c.classList.toggle('wide', on.length % 2 === 1 && i === 0); });
    $('#count').textContent = `${on.length} courses shown`;
  };
  filters.forEach(f => f.addEventListener('click', () => filter(f)));

  /* Meeting form: a preview, so nothing is sent */
  const form = $('#meeting-form');
  if (form) form.addEventListener('submit', e => { e.preventDefault(); const n = $('.note', form); n.hidden = false; n.scrollIntoView({ block: 'nearest' }); });

  /* Questions */
  $$('.q button').forEach(b => b.addEventListener('click', () => {
    const q = b.closest('.q'), open = !q.classList.contains('open');
    $$('.q').forEach(x => { const o = x === q && open; x.classList.toggle('open', o); $('button', x).setAttribute('aria-expanded', o); });
  }));

  /* Entrances and the one-time count up */
  const count = el => {
    const end = +el.dataset.to, t0 = performance.now(), run = t => {
      const p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))).toLocaleString('en-IN');
      if (p < 1) requestAnimationFrame(run);
    };
    requestAnimationFrame(run);
  };
  const io = new IntersectionObserver(list => list.forEach(x => {
    if (!x.isIntersecting) return;
    io.unobserve(x.target); x.target.classList.add('in');
    if (!calm && x.target.dataset.to) count(x.target);
  }), { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .journey, [data-to]').forEach(e => io.observe(e));
})();
