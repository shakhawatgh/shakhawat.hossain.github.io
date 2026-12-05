// Motion & interaction: reveals, counters, fireflies, parallax, lightbox, map, filters…
import { esc, has, list, icon } from './lib.js';

export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------------------------------------------------------------- reveal on scroll */
export function reveal(root = document) {
  const els = root.querySelectorAll('.fade-up, .split, .stepper, [data-count]');
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((e) => { e.classList.add('in'); if (e.dataset.count) e.textContent = e.dataset.count; });
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add('in');
      if (en.target.dataset.count) countUp(en.target);
      io.unobserve(en.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  els.forEach((e) => io.observe(e));
}

function countUp(el) {
  const target = String(el.dataset.count);
  const m = target.match(/^(\d+(?:\.\d+)?)(.*)$/);
  if (!m) { el.textContent = target; return; }
  const end = parseFloat(m[1]), suffix = m[2], dec = (m[1].split('.')[1] || '').length;
  const t0 = performance.now(), dur = 1600;
  const tick = (t) => {
    const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    el.innerHTML = `${(end * e).toFixed(dec)}${suffix ? `<sup>${esc(suffix)}</sup>` : ''}`;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---------------------------------------------------------------- statement: words light up while scrolling */
export function scrollWords(el) {
  if (!el) return;
  const words = [...el.querySelectorAll('.sw')];
  if (reduced) { words.forEach((w) => w.classList.add('lit')); return; }
  const update = () => {
    const r = el.getBoundingClientRect();
    const vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('lit', i < n));
  };
  addEventListener('scroll', update, { passive: true });
  update();
}

/* ---------------------------------------------------------------- header, progress, parallax, to-top */
export function chrome() {
  const header = document.querySelector('.site-header');
  const bar = document.querySelector('.progress');
  const media = document.querySelector('.hero-media');
  const top = document.querySelector('.to-top');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
      header?.classList.toggle('solid', y > 30);
      if (bar) bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
      if (media && !reduced && y < innerHeight * 1.2) media.style.transform = `translate3d(0, ${y * 0.28}px, 0)`;
      top?.classList.toggle('show', y > innerHeight);
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  top?.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  // mobile menu
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  const setOpen = (open) => {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle?.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}

/* ---------------------------------------------------------------- page-leave fade (when no native view transitions) */
export function pageTransitions() {
  if (reduced || 'onpagereveal' in window) return;
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname && url.search === location.search) return;
    if (!/\.html$|\/$/.test(url.pathname)) return;
    e.preventDefault();
    document.getElementById('main')?.classList.add('leaving');
    setTimeout(() => { location.href = a.href; }, 200);
  });
  addEventListener('pageshow', (e) => { if (e.persisted) document.getElementById('main')?.classList.remove('leaving'); });
}

/* ---------------------------------------------------------------- fireflies */
export function fireflies(canvas) {
  if (!canvas || reduced) return;
  const ctx = canvas.getContext('2d');
  let w, h, dpr, flies = [], running = true, raf;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(70, (w * h) / 22000));
    flies = Array.from({ length: n }, () => ({
      x: Math.random() * w, y: h * 0.25 + Math.random() * h * 0.75,
      r: 0.8 + Math.random() * 1.8, a: Math.random() * Math.PI * 2,
      s: 0.15 + Math.random() * 0.35, ph: Math.random() * Math.PI * 2, f: 0.6 + Math.random() * 1.4,
    }));
  };
  const draw = (t) => {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const p of flies) {
      p.a += (Math.random() - 0.5) * 0.12;
      p.x += Math.cos(p.a) * p.s; p.y += Math.sin(p.a) * p.s - 0.05;
      if (p.x < -10) p.x = w + 10; if (p.x > w + 10) p.x = -10;
      if (p.y < h * 0.15) p.y = h + 10; if (p.y > h + 10) p.y = h * 0.3;
      const glow = 0.35 + 0.65 * Math.max(0, Math.sin(t / 1000 * p.f + p.ph));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 7);
      g.addColorStop(0, `rgba(222, 245, 170, ${0.85 * glow})`);
      g.addColorStop(0.25, `rgba(190, 230, 140, ${0.35 * glow})`);
      g.addColorStop(1, 'rgba(190, 230, 140, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 7, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  resize();
  addEventListener('resize', resize);
  new IntersectionObserver(([en]) => {
    running = en.isIntersecting;
    cancelAnimationFrame(raf);
    if (running) raf = requestAnimationFrame(draw);
  }).observe(canvas);
}

/* ---------------------------------------------------------------- "View" cursor badge over media */
export function cursorBadge() {
  if (!fine || reduced) return;
  const b = document.createElement('div');
  b.className = 'cursor-badge'; b.textContent = 'View';
  document.body.appendChild(b);
  let x = 0, y = 0, cx = 0, cy = 0, on = false;
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    const t = e.target.closest?.('[data-cursor]');
    if (!!t !== on) { on = !!t; b.classList.toggle('show', on); }
    if (t) b.textContent = t.dataset.cursor;
  }, { passive: true });
  const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; b.style.translate = `${cx}px ${cy}px`; requestAnimationFrame(loop); };
  loop();
}

/* ---------------------------------------------------------------- toast */
export function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._h);
  t._h = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------------------------------------------------------------- lightbox */
export function lightbox(figures) {
  if (!figures.length) return;
  const items = figures.map((f) => ({ src: f.querySelector('img').src, cap: f.querySelector('figcaption')?.textContent || '' }));
  let lb = document.querySelector('.lightbox');
  if (!lb) {
    lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = `<div class="lb-stage"></div><div class="lb-bar"><span class="lb-cap"></span><span class="lb-count"></span></div>
      <button class="lb-btn lb-close" aria-label="Close">${icon('x')}</button>
      <button class="lb-btn lb-prev" aria-label="Previous photo">${icon('arrow-right')}</button>
      <button class="lb-btn lb-next" aria-label="Next photo">${icon('arrow-right')}</button>`;
    document.body.appendChild(lb);
  }
  let i = 0, last = null;
  const show = (n) => {
    i = (n + items.length) % items.length;
    lb.querySelector('.lb-stage').innerHTML = `<img src="${esc(items[i].src)}" alt="${esc(items[i].cap)}">`;
    lb.querySelector('.lb-cap').textContent = items[i].cap;
    lb.querySelector('.lb-count').textContent = `${i + 1} / ${items.length}`;
  };
  const open = (n) => { last = document.activeElement; show(n); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); };
  const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; last?.focus(); };
  figures.forEach((f, n) => {
    f.tabIndex = 0; f.setAttribute('role', 'button');
    f.addEventListener('click', () => open(n));
    f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); } });
  });
  lb.querySelector('.lb-close').onclick = close;
  lb.querySelector('.lb-prev').onclick = () => show(i - 1);
  lb.querySelector('.lb-next').onclick = () => show(i + 1);
  lb.onclick = (e) => { if (e.target === lb || e.target.classList.contains('lb-stage')) close(); };
  addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  let sx = null;
  lb.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  lb.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) show(i + (e.clientX < sx ? 1 : -1)); sx = null; });
}

/* ---------------------------------------------------------------- project filters (FLIP) */
export function filters(bar, grid) {
  if (!bar || !grid) return;
  bar.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip');
    if (!chip) return;
    bar.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    const cat = chip.dataset.cat;
    const cards = [...grid.children];
    const first = new Map(cards.map((c) => [c, c.getBoundingClientRect()]));
    cards.forEach((c) => c.classList.toggle('is-hidden', cat !== '*' && c.dataset.cat !== cat));
    if (reduced) return;
    cards.forEach((c) => {
      if (c.classList.contains('is-hidden')) return;
      const a = first.get(c), b = c.getBoundingClientRect();
      const wasHidden = a.width === 0;
      c.animate(wasHidden
        ? [{ opacity: 0, transform: 'translateY(30px) scale(.97)' }, { opacity: 1, transform: 'none' }]
        : [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: 'none' }],
      { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
  });
}

/* ---------------------------------------------------------------- map */
export async function buildMap(host, sites, { active = null, links = {}, interactive = true, onHover } = {}) {
  if (!host) return null;
  const svgText = await fetch('assets/img/bangladesh.svg').then((r) => r.text());
  host.insertAdjacentHTML('afterbegin', svgText);
  const svg = host.querySelector('svg');
  const s = +svg.dataset.scale, tx = +svg.dataset.tx, ty = +svg.dataset.ty, rad = Math.PI / 180;
  const project = (lon, lat) => [s * lon * rad + tx, -s * Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) + ty];
  const g = svg.querySelector('.map-markers');
  const vb = svg.viewBox.baseVal;
  let tip = host.querySelector('.map-tip');
  if (!tip) { tip = document.createElement('div'); tip.className = 'map-tip'; host.appendChild(tip); }
  const NS = 'http://www.w3.org/2000/svg';
  const markers = new Map();
  list(sites).filter((x) => Number.isFinite(+x.lat) && Number.isFinite(+x.lon)).forEach((site, k) => {
    const [x, y] = project(+site.lon, +site.lat);
    const outer = document.createElementNS(NS, 'g');
    outer.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const m = document.createElementNS(NS, 'g');
    m.setAttribute('class', `marker marker-in ${site.kind === 'base' ? 'base' : ''} ${active && active !== site.id ? 'dim' : ''} ${active === site.id ? 'active' : ''}`);
    m.style.setProperty('--d', `${0.15 + k * 0.08}s`);
    m.innerHTML = '<circle class="halo" r="13"/><circle class="ring" r="8"/><circle class="dot" r="6"/>';
    outer.appendChild(m);
    g.appendChild(outer);
    markers.set(site.id, m);
    if (!interactive) return;
    m.setAttribute('tabindex', '0');
    m.setAttribute('role', 'link');
    m.setAttribute('aria-label', `${site.name}: ${site.label || ''}`);
    const show = () => {
      const box = svg.getBoundingClientRect(), hb = host.getBoundingClientRect();
      tip.innerHTML = `<strong>${esc(site.name)}</strong>${has(site.label) ? `<small>${esc(site.label)}</small>` : ''}`;
      tip.style.left = `${box.left - hb.left + (x / vb.width) * box.width}px`;
      tip.style.top = `${box.top - hb.top + (y / vb.height) * box.height}px`;
      tip.classList.add('show');
      onHover?.(site.id);
    };
    const hide = () => { tip.classList.remove('show'); onHover?.(null); };
    m.addEventListener('mouseenter', show); m.addEventListener('focus', show);
    m.addEventListener('mouseleave', hide); m.addEventListener('blur', hide);
    const go = () => { if (links[site.id]) location.href = links[site.id]; };
    m.addEventListener('click', go);
    m.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
  });
  return {
    highlight(id) { markers.forEach((m, k) => m.classList.toggle('active', k === id)); },
  };
}
