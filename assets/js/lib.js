// Shared helpers: escaping, formatting, icons, photos and fallback artwork.
import { ICONS } from './icons.js';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const has = (v) => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && String(v).trim() !== '');
export const list = (v) => (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined && x !== '') : []);
export const params = new URLSearchParams(location.search);

export const safeUrl = (u) => {
  const s = String(u ?? '').trim();
  if (/^(https?:|mailto:|tel:)/i.test(s)) return s;
  if (/^(javascript|data|vbscript):/i.test(s)) return '';
  return s; // relative link inside the site
};
export const isExternal = (u) => /^https?:/i.test(String(u || ''));
export const ext = (u) => (isExternal(u) ? ' target="_blank" rel="noopener"' : '');

// Escapes text, then allows [label](url) links and **bold**.
export const fmt = (t) => esc(t)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) => {
    const u = safeUrl(url.replace(/&amp;/g, '&'));
    return u ? `<a class="inline" href="${esc(u)}"${ext(u)}>${label}</a>` : label;
  })
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');

export const icon = (name, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.leaf}</svg>`;
export const arrow = (cls = '') => icon('arrow-right', `arrow ${cls}`);
export const linkify = (url, inner, cls = '') => {
  const u = safeUrl(url);
  return has(u) ? `<a class="${cls}" href="${esc(u)}"${ext(u)}>${inner}</a>` : inner;
};

// Splits a heading into words for the reveal animation.
export const splitWords = (text) => esc(text).split(/\s+/).filter(Boolean)
  .map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(' ');

// ---------------------------------------------------------------- colours per category
const PALETTE = ['#b9da8f', '#e7bb6b', '#86cbc4', '#e39d7c', '#a9b8f0', '#d7a6d9'];
const CAT_ICONS = { 'restoration': 'sprout', 'carbon': 'hand-coins', 'biodiversity': 'bird', 'forest': 'trees', 'management': 'landmark', 'ecosystem': 'droplets', 'people': 'users', 'wildlife': 'paw-print', 'urban': 'building-2', 'research': 'microscope' };
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const catColor = (cat, cats = []) => {
  const i = cats.indexOf(cat);
  return PALETTE[(i >= 0 ? i : hash(cat)) % PALETTE.length];
};
export const catIcon = (cat) => {
  const k = String(cat || '').toLowerCase();
  for (const key of Object.keys(CAT_ICONS)) if (k.includes(key)) return CAT_ICONS[key];
  return 'leaf';
};

// Generated artwork used until a real photo is uploaded.
export const art = ({ color = '#b9da8f', iconName = 'leaf', label = '', seed = '' } = {}) => {
  const h = hash(seed || label);
  return `<div class="art" style="--c:${color};--rot:${(h % 40) - 20}deg;--sc:${1 + (h % 30) / 100}" aria-hidden="true">
    <span class="art-icon">${icon(iconName)}</span>${label ? `<span class="art-label">${esc(label)}</span>` : ''}</div>`;
};

// ---------------------------------------------------------------- photo discovery
// Photos are found by name: <folder>/cover.jpg, <folder>/1.jpg, 2.jpg … (any common extension).
const EXTS = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG'];
const cache = new Map();
export function probe(base) {
  if (cache.has(base)) return cache.get(base);
  const p = new Promise((resolve) => {
    let i = 0;
    const img = new Image();
    const next = () => { if (i >= EXTS.length) return resolve(null); img.src = `${base}.${EXTS[i++]}`; };
    img.onload = () => resolve(img.src);
    img.onerror = next;
    next();
  });
  cache.set(base, p);
  return p;
}
export async function firstPhoto(bases) {
  for (const b of bases) { const u = await probe(b); if (u) return u; }
  return null;
}
export async function discoverGallery(folder, max = 12) {
  const found = [];
  for (let n = 1; n <= max; n++) {
    const u = await probe(`${folder}/${n}`);
    if (!u) break;
    found.push(u);
  }
  return found;
}

// Fills every .media[data-photo] / .hero-media[data-photo] with its photo when one exists.
export function hydrateMedia(root = document) {
  root.querySelectorAll('[data-photo]').forEach(async (el) => {
    const bases = el.dataset.photo.split('|').filter(Boolean);
    const url = await firstPhoto(bases);
    if (!url) return;
    const img = new Image();
    img.alt = el.dataset.alt || '';
    img.decoding = 'async';
    img.onload = () => requestAnimationFrame(() => img.classList.add('loaded'));
    img.src = url;
    el.appendChild(img);
    el.classList.add('has-photo');
  });
}

export const projectFolder = (id) => `assets/img/projects/${id}`;
export const roleFolder = (id) => `assets/img/experience/${id}`;
