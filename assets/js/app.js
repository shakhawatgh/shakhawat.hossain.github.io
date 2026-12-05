// Entry point: loads content.yml, renders the current page, header state and footer.
// You should not need to edit this file. Edit content.yml instead.
import { load } from './vendor/js-yaml.mjs';
import { esc, has, list, icon, ext, hydrateMedia } from './lib.js';
import { reveal, chrome, pageTransitions, cursorBadge } from './fx.js';
import * as pages from './pages.js';

const PAGE = document.body.dataset.page || 'home';

function footer(d) {
  const p = d.profile || {};
  const links = list(p.links).filter((l) => has(l.url));
  const nav = [...document.querySelectorAll('.nav-links a')].map((a) => `<li><a href="${a.getAttribute('href')}">${esc(a.textContent)}</a></li>`).join('');
  const credits = list(d.credits);
  return `
  <div class="wrap foot">
    <div>
      <a class="brand" href="index.html"><span class="brand-mark">${icon('leaf')}</span>${esc(p.name)}</a>
      <p>${esc(p.role || '')}${has(p.focus) ? `. ${esc(p.focus)}` : ''}</p>
    </div>
    <div><h4>Explore</h4><ul>${nav}</ul></div>
    <div><h4>Connect</h4><ul>${links.map((l) => `<li><a href="${esc(l.url)}"${ext(l.url)}>${esc(l.label)}</a></li>`).join('')}</ul></div>
  </div>
  <div class="wrap foot-bottom">
    <span>© ${new Date().getFullYear()} ${esc(p.name)}${has(d.site?.last_updated) ? ` · Updated ${esc(d.site.last_updated)}` : ''}</span>
    ${credits.length ? `<details><summary>Photo credits</summary><ul>${credits.map((c) => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.text)}</a> (${esc(c.license)}, via Wikimedia Commons)</li>`).join('')}</ul></details>` : ''}
  </div>`;
}

function showError(err) {
  const line = err?.mark ? ` (around line ${err.mark.line + 1})` : '';
  document.getElementById('main').innerHTML = `<div class="wrap"><div class="error-box" role="alert">
    <h2>The page content could not be loaded</h2>
    <p>There is probably a small formatting mistake in <b>content.yml</b>${line}. Check the indentation (spaces only), the dash in front of list items and the quotes around text that contains a colon.</p>
    <pre>${esc(err?.message || err)}</pre>
    ${location.protocol === 'file:' ? '<p>Opening the files directly from your computer does not work. View the published website, or run a local server (see README).</p>' : ''}
  </div></div>`;
  console.error(err);
}

async function init() {
  chrome();
  pageTransitions();
  let d;
  try {
    const res = await fetch('content.yml', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Could not load content.yml (HTTP ${res.status})`);
    d = load(await res.text()) || {};
  } catch (err) { showError(err); return; }

  try {
    const render = pages[PAGE] || pages.notFound;
    const out = render(d);
    const main = document.getElementById('main');
    main.innerHTML = out.html;
    document.getElementById('site-footer').innerHTML = footer(d);
    const name = d.profile?.name || '';
    document.title = out.title ? `${out.title} | ${name}` : PAGE === 'home' ? `${name} | ${d.profile?.role || ''}` : `${d.pages?.[PAGE]?.title || PAGE} | ${name}`;
    if (has(d.site?.description) && PAGE === 'home') document.querySelector('meta[name="description"]')?.setAttribute('content', d.site.description);
    document.querySelectorAll('.brand-name').forEach((el) => { el.textContent = name || el.textContent; });

    hydrateMedia(main);
    requestAnimationFrame(() => reveal(document));
    cursorBadge();
    await out.after?.();
    if (location.hash && !/^#theme-/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch (err) { showError(err); }
}

init();
