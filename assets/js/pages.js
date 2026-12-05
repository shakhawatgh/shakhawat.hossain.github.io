// Page renderers. Each returns { html, title?, after? }.
import {
  esc, has, list, fmt, icon, arrow, linkify, ext, splitWords, params,
  art, catColor, catIcon, projectFolder, roleFolder, discoverGallery, hydrateMedia,
} from './lib.js';
import { reveal, scrollWords, fireflies, lightbox, filters, buildMap, toast } from './fx.js';

/* ================================================================ data helpers */
const byId = (arr, id) => list(arr).find((x) => x.id === id);
const yearOf = (s) => { const m = String(s || '').match(/(19|20)\d{2}/); return m ? +m[0] : null; };
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const toDate = (s) => {
  if (/present|current|now/i.test(String(s))) return new Date();
  const y = yearOf(s); if (!y) return null;
  const mi = MONTHS.findIndex((m) => String(s).toLowerCase().includes(m));
  return new Date(y, mi >= 0 ? mi : 0, 1);
};
const duration = (a, b) => {
  const s = toDate(a), e = toDate(b || a);
  if (!s || !e) return '';
  const months = Math.max(1, (e.getFullYear() - s.getFullYear()) * 12 + e.getMonth() - s.getMonth() + 1);
  const y = Math.floor(months / 12), m = months % 12;
  return [y ? `${y} yr${y > 1 ? 's' : ''}` : '', m ? `${m} mo${m > 1 ? 's' : ''}` : ''].filter(Boolean).join(' ');
};
const when = (e) => `${esc(e.start)}${has(e.end) && e.end !== e.start ? ` – ${esc(e.end)}` : ''}`;
const categories = (d) => [...new Set(list(d.projects).map((p) => p.category).filter(Boolean))];
const rolesForProject = (d, pid) => list(d.experience).filter((e) => list(e.projects).includes(pid));
const projectHref = (p) => `projects.html?id=${encodeURIComponent(p.id)}`;
const roleHref = (e) => `experience.html?id=${encodeURIComponent(e.id)}`;
const boldMe = (d, a) => { const me = d.profile?.name; return me ? esc(a).replace(esc(me), `<b>${esc(me)}</b>`) : esc(a); };

function stats(d) {
  const exp = list(d.experience);
  const years = exp.map((e) => yearOf(e.start)).filter(Boolean);
  const auto = {
    years: years.length ? `${new Date().getFullYear() - Math.min(...years)}+` : '',
    projects: String(list(d.projects).length),
    landscapes: String(list(d.field_sites).filter((s) => s.kind !== 'base').length),
    institutions: String(new Set(exp.map((e) => e.org_short || e.org)).size),
  };
  return list(d.highlights).map((h) => ({ label: h.label, value: has(h.value) ? String(h.value) : auto[h.auto] || '' })).filter((h) => has(h.value));
}

/* ================================================================ shared blocks */
function credit(d, src) {
  const c = list(d.credits).find((x) => has(x.image) && x.image === src);
  return c ? `<a class="credit" href="${esc(c.url)}" target="_blank" rel="noopener">Photo: ${esc(c.text)} · ${esc(c.license)}</a>` : '';
}

function hero(d, { page, title, lead, crumbs = [], extra = '', detail = false, photo = '', artOpts = null, cover }) {
  const cfg = d.pages?.[page] || {};
  const src = cover ?? cfg.cover;
  const media = photo
    ? `<div class="hero-media" data-photo="${esc(photo)}">${artOpts ? art(artOpts) : ''}</div>`
    : has(src) ? `<div class="hero-media"><img src="${esc(src)}" alt="" fetchpriority="high" onload="this.classList.add('loaded')"></div>` : '';
  const crumbHtml = crumbs.length ? `<nav class="crumbs fade-up" aria-label="Breadcrumb"><a href="index.html">Home</a>${crumbs.map((c, i) =>
    `<span class="sep">/</span>${i === crumbs.length - 1 ? `<span aria-current="page">${esc(c.label)}</span>` : `<a href="${esc(c.href)}">${esc(c.label)}</a>`}`).join('')}</nav>` : '';
  return `
  <section class="hero ${detail ? 'detail' : ''}">
    ${media}
    <div class="wrap">
      ${crumbHtml}
      <h1 class="split">${splitWords(title ?? cfg.title ?? '')}</h1>
      ${has(lead ?? cfg.lead) ? `<p class="hero-lead fade-up" style="--d:.35s">${fmt(lead ?? cfg.lead)}</p>` : ''}
      ${extra}
    </div>
    ${!photo && has(src) ? credit(d, src) : ''}
  </section>`;
}

function projectCard(d, p, { wide = false, i = 0 } = {}) {
  const cats = categories(d);
  const color = catColor(p.category, cats);
  const partners = list(p.partners).filter((x) => /fund|support/i.test(x.role)).slice(0, 2);
  return `
  <a class="pcard ${wide ? 'wide' : ''} fade-up" href="${projectHref(p)}" data-cat="${esc(p.category)}" style="--d:${(i % 2) * 0.08}s">
    <div class="media" data-cursor="View" data-photo="${projectFolder(p.id)}/cover|${projectFolder(p.id)}/1" data-alt="${esc(p.short_title || p.title)}">
      ${art({ color, iconName: catIcon(p.category), label: p.location, seed: p.id })}
      ${has(p.category) ? `<span class="media-tag">${esc(p.category)}</span>` : ''}
    </div>
    <div class="pcard-body">
      <div class="pcard-meta"><b>${esc(p.role)}</b><span>${esc(p.period)}</span></div>
      <h3>${esc(wide ? p.title : p.short_title || p.title)}</h3>
      ${has(p.summary) ? `<p>${fmt(p.summary)}</p>` : ''}
      ${partners.length ? `<div class="partners">${partners.map((x) => `<i>${esc(x.role)}</i> ${esc(x.name)}`).join('<br>')}</div>` : ''}
    </div>
  </a>`;
}

function gallerySection(title, folder, captions) {
  return `
  <div class="split2" data-gallery="${esc(folder)}" data-captions="${esc(JSON.stringify(list(captions)))}" hidden>
    <aside class="side"><span class="kicker">Field photos</span><h2>${title}</h2></aside>
    <div class="gallery-host"></div>
  </div>`;
}

async function fillGallery(d) {
  const host = document.querySelector('[data-gallery]');
  if (!host) return;
  const folder = host.dataset.gallery;
  const caps = JSON.parse(host.dataset.captions || '[]');
  const max = +d.settings?.max_photos_per_page || 12;
  const photos = await discoverGallery(folder, max);
  const target = host.querySelector('.gallery-host');
  if (photos.length) {
    target.innerHTML = `<div class="gallery">${photos.map((u, i) => `<figure class="fade-up in"><img src="${esc(u)}" alt="${esc(caps[i] || `Photo ${i + 1}`)}" loading="lazy">${has(caps[i]) ? `<figcaption>${esc(caps[i])}</figcaption>` : ''}</figure>`).join('')}</div>`;
    host.hidden = false;
    lightbox([...target.querySelectorAll('figure')]);
  } else if (params.has('photos')) {
    const slots = ['cover', '1', '2', '3', '4', '5'];
    target.innerHTML = `<p class="note">${icon('camera')}Photo upload guide (only you see this, because the address ends with <code>&amp;photos</code>). Upload JPG files with exactly these names:</p>
      <div class="slots">${slots.map((s) => `<div class="slot"><div><b>${s === 'cover' ? 'Cover photo' : `Photo ${s}`}</b><code>${esc(folder)}/${s}.jpg</code></div></div>`).join('')}</div>`;
    host.hidden = false;
  }
}

function pager(prev, next, hrefFn, labelFn, kind) {
  if (!prev && !next) return '';
  return `<nav class="pager wrap" aria-label="More ${kind}">
    ${prev ? `<a href="${hrefFn(prev)}"><small>← Previous ${kind}</small><span>${esc(labelFn(prev))}</span></a>` : '<span></span>'}
    ${next ? `<a href="${hrefFn(next)}"><small>Next ${kind} →</small><span>${esc(labelFn(next))}</span></a>` : '<span></span>'}
  </nav>`;
}

/* ================================================================ HOME */
export function home(d) {
  const p = d.profile || {};
  const links = list(p.links).filter((l) => has(l.url) && !/^mailto:/.test(l.url));
  const nums = stats(d);
  const themes = list(d.research?.themes);
  const featured = list(d.projects).filter((x) => x.featured).slice(0, 3);
  const current = list(d.experience)[0];
  const ms = list(d.manuscripts_under_review)[0];
  const lead = list(d.projects).find((x) => /lead/i.test(x.role) && /ongoing/i.test(x.status || ''));
  const news = list(d.news);

  // summary → words; **key phrases** highlighted
  let k = 0;
  const words = String(p.summary || '').split(/(\*\*[^*]+\*\*)/).flatMap((chunk) => {
    const key = /^\*\*/.test(chunk);
    return chunk.replace(/\*\*/g, '').split(/\s+/).filter(Boolean).map((w) => `<span class="sw ${key ? 'key' : ''}">${esc(w)}</span>`);
  }).join(' ');

  const html = `
  <section class="hero home">
    <div class="hero-media"><img src="${esc(d.pages?.home?.cover || '')}" alt="" fetchpriority="high" onload="this.classList.add('loaded')"></div>
    <canvas class="fireflies" aria-hidden="true"></canvas>
    <div class="wrap home-grid">
      <div>
        ${has(p.position) ? `<span class="pill fade-up"><span class="dot"></span>${esc(p.position)}${has(p.organization_short) ? ` · ${esc(p.organization_short)}` : ''}</span>` : ''}
        <h1 class="split" style="margin-top:26px">${splitWords(p.name)}</h1>
        ${has(p.role) ? `<p class="home-role fade-up" style="--d:.45s">${esc(p.role)}</p>` : ''}
        ${has(p.focus) ? `<p class="home-focus fade-up" style="--d:.55s">${esc(p.focus)}</p>` : ''}
        <div class="home-actions fade-up" style="--d:.7s">
          <a class="btn btn-solid" href="research.html">Explore my research ${arrow()}</a>
          <a class="btn btn-line" href="contact.html">Get in touch</a>
          ${links.length ? `<div class="socials">${links.map((l) => `<a class="social" href="${esc(l.url)}"${ext(l.url)} aria-label="${esc(l.label)}" title="${esc(l.label)}">${icon(l.icon)}</a>`).join('')}</div>` : ''}
        </div>
      </div>
      ${has(p.photo) ? `<div class="portrait fade-up" style="--d:.3s"><div class="portrait-img"><img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}"></div></div>` : ''}
    </div>
    <div class="now"><div class="wrap">
      <span class="now-pos">${icon('map-pin')}<span>${has(p.unit) ? `${esc(p.unit)}, ` : ''}<b>${esc(p.organization_short || p.organization || '')}</b>${has(p.location) ? ` · ${esc(p.location)}` : ''}</span></span>
      <span class="scroll-cue">Scroll<span class="bar"></span></span>
    </div></div>
    ${credit(d, d.pages?.home?.cover)}
  </section>

  ${has(words) ? `
  <section class="section">
    <div class="wrap">
      <span class="kicker fade-up">About my work</span>
      <div class="statement-wrap" style="margin-top:28px">
        <p class="statement">${words}</p>
        <div class="statement-aside fade-up">
          <p>Fieldwork in hill forests, Sal forests, mangroves and cities, combining ecology, soils and social research.</p>
          <a class="more" href="about.html">More about me <span class="line"></span></a>
        </div>
      </div>
      ${nums.length ? `<div class="numbers">${nums.map((n) => `<div class="num fade-up"><b data-count="${esc(n.value)}">0</b><span>${esc(n.label)}</span></div>`).join('')}</div>` : ''}
    </div>
  </section>` : ''}

  ${themes.length ? `
  <div class="marquee" aria-hidden="true"><div class="marquee-track">${[0, 1].map(() => `<span>${themes.map((t) => esc(t.title)).join('</span><span>')}</span>`).join('')}</div></div>` : ''}

  ${current || ms || lead ? `
  <section class="section">
    <div class="wrap">
      <div class="head"><div><span class="kicker">Currently</span><h2 class="split">${splitWords('What I am working on')}</h2></div></div>
      <div class="rows">
        ${current ? `<a class="row fade-up" href="${roleHref(current)}"><span class="row-n">Role</span><span class="row-t">${esc(current.role)}, ${esc(current.org_short || current.org)}<small>${esc(current.summary || current.unit || '')}</small></span><span class="row-i">${arrow()}</span></a>` : ''}
        ${lead ? `<a class="row fade-up" href="${projectHref(lead)}"><span class="row-n">${esc(lead.role)}</span><span class="row-t">${esc(lead.short_title || lead.title)}<small>${list(lead.partners).map((x) => `${esc(x.role)} ${esc(x.name)}`).join(' · ')}</small></span><span class="row-i">${arrow()}</span></a>` : ''}
        ${ms ? `<a class="row fade-up" href="research.html#current"><span class="row-n">Paper</span><span class="row-t">${esc(ms.title)}<small>Manuscript ${esc(String(ms.status || 'under review').toLowerCase())}</small></span><span class="row-i">${arrow()}</span></a>` : ''}
      </div>
    </div>
  </section>` : ''}

  ${themes.length ? `
  <section class="section alt">
    <div class="wrap">
      <div class="head"><div><span class="kicker">Research focus</span><h2 class="split">${splitWords('Ecology first, from canopy to soil')}</h2></div>
        <a class="more" href="research.html">All research themes <span class="line"></span></a></div>
      <div class="rows">
        ${themes.slice(0, 5).map((t, i) => `<a class="row fade-up" href="research.html#theme-${esc(t.id)}"><span class="row-n">${String(i + 1).padStart(2, '0')}</span><span class="row-t">${esc(t.title)}<small>${esc(t.text)}</small></span><span class="row-i">${icon(t.icon)}</span></a>`).join('')}
      </div>
    </div>
  </section>` : ''}

  ${featured.length ? `
  <section class="section">
    <div class="wrap">
      <div class="head"><div><span class="kicker">Selected projects</span><h2 class="split">${splitWords('Work in the field')}</h2></div>
        <a class="more" href="projects.html">All projects <span class="line"></span></a></div>
      <div class="featured">${featured.map((x, i) => projectCard(d, x, { i })).join('')}</div>
    </div>
  </section>` : ''}

  ${news.length ? `
  <section class="section alt"><div class="wrap">
    <div class="head"><div><span class="kicker">News</span><h2>Latest</h2></div></div>
    <div class="lrows">${news.map((n) => `<div class="fade-up"><span class="k">${esc(n.date)}</span><h4>${has(n.url) ? linkify(n.url, fmt(n.text), 'ulink') : fmt(n.text)}</h4><span></span></div>`).join('')}</div>
  </div></section>` : ''}

  ${cta(d)}`;

  return {
    html,
    after() {
      fireflies(document.querySelector('.fireflies'));
      scrollWords(document.querySelector('.statement'));
    },
  };
}

function cta(d) {
  const c = d.contact || {};
  return `
  <section class="cta">
    <div class="wrap">
      <h2 class="split">${splitWords(c.heading || 'Get in touch')}</h2>
      ${has(c.text) ? `<p class="fade-up">${fmt(c.text)}</p>` : ''}
      <a class="btn btn-solid fade-up" href="contact.html">Contact me ${arrow()}</a>
    </div>
  </section>`;
}

/* ================================================================ ABOUT */
export function about(d) {
  const p = d.profile || {};
  const paras = String(p.bio || '').split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const links = list(p.links).filter((l) => has(l.url));
  const lead = list(d.leadership);
  const facts = [
    ['Current role', [p.position, p.organization_short].filter(Boolean).join(', ')],
    ['Based in', p.location],
    ['Languages', list(d.languages).map((l) => `${l.name} (${l.level})`).join(', ')],
    ['Interests', list(p.hobbies).join(', ')],
  ].filter(([, v]) => has(v));
  const html = `
  ${hero(d, { page: 'about', crumbs: [{ label: d.pages?.about?.title || 'About' }] })}
  <section class="section">
    <div class="wrap about-grid">
      ${has(p.photo) ? `<div class="portrait fade-up"><div class="portrait-img"><img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}"></div></div>` : '<div></div>'}
      <div>
        <div class="prose">${paras.map((x, i) => `<p class="fade-up" style="--d:${i * 0.08}s">${fmt(x)}</p>`).join('')}</div>
        ${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div class="fade-up"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
        <div class="home-actions fade-up">
          ${has(p.cv) ? `<a class="btn btn-solid" href="${esc(p.cv)}" target="_blank" rel="noopener">${icon('download')} Download CV</a>` : ''}
          <a class="btn ${has(p.cv) ? 'btn-line' : 'btn-solid'}" href="research.html">My research ${arrow()}</a>
          ${links.length ? `<div class="socials">${links.map((l) => `<a class="social" href="${esc(l.url)}"${ext(l.url)} aria-label="${esc(l.label)}" title="${esc(l.label)}">${icon(l.icon)}</a>`).join('')}</div>` : ''}
        </div>
      </div>
    </div>
  </section>
  ${lead.length ? `
  <section class="section alt">
    <div class="wrap split2">
      <aside class="side"><span class="kicker">Beyond research</span><h2>Leadership <em>&amp; outreach</em></h2><p>Student leadership, climate action and community education.</p></aside>
      <div class="lrows icons">
        ${lead.map((l) => `<div class="fade-up"><span class="ic">${icon(l.icon || 'users')}</span><div><h4>${esc(l.title)}</h4><span class="sub">${esc(l.org)}${has(l.text) ? `<br>${fmt(l.text)}` : ''}</span></div><span class="y">${esc(l.period || '')}</span></div>`).join('')}
      </div>
    </div>
  </section>` : ''}
  ${cta(d)}`;
  return { html };
}

/* ================================================================ RESEARCH */
export function research(d) {
  const r = d.research || {};
  const themes = list(r.themes);
  const projects = list(d.projects);
  const related = (t) => projects.filter((p) => list(p.themes).includes(t.id));
  const mss = list(d.manuscripts_under_review);
  const outputs = list(r.outputs);
  const pubs = list(d.publications);
  const methods = list(r.methods);

  const panel = (t) => {
    const rel = related(t);
    return `<div class="panel-inner">
      <div class="panel-icon">${icon(t.icon)}</div>
      <h3>${esc(t.title)}</h3>
      <p>${fmt(t.text)}</p>
      ${rel.length ? `<div class="panel-rel"><h4>Related projects</h4>${rel.slice(0, 5).map((p) => `<a href="${projectHref(p)}">${esc(p.short_title || p.title)} ${icon('arrow-up-right')}</a>`).join('')}</div>` : ''}
    </div>`;
  };

  const html = `
  ${hero(d, { page: 'research', crumbs: [{ label: d.pages?.research?.title || 'Research' }] })}
  <section class="section">
    <div class="wrap">
      ${has(r.statement) ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Statement</span><h2>Research <em>vision</em></h2></aside>
        <p class="statement" style="max-width:34ch"><span class="sw lit">${esc(r.statement)}</span></p>
      </div>` : ''}

      ${themes.length ? `
      <div class="split2" id="themes">
        <aside class="side"><span class="kicker">Themes</span><h2>Research <em>interests</em></h2><p>Select a theme to see the projects connected to it.</p></aside>
        <div class="explorer">
          <div class="rows" role="tablist" aria-label="Research themes">
            ${themes.map((t, i) => `
            <button class="row ${i === 0 ? 'active' : ''}" role="tab" id="theme-${esc(t.id)}" data-i="${i}" aria-selected="${i === 0}">
              <span class="row-n">${String(i + 1).padStart(2, '0')}</span><span class="row-t">${esc(t.title)}</span><span class="row-i">${icon(t.icon)}</span>
            </button>
            <div class="acc-body"><div class="acc-inner"><p>${fmt(t.text)}</p>${related(t).slice(0, 4).map((p) => `<a href="${projectHref(p)}">→ ${esc(p.short_title || p.title)}</a>`).join('')}</div></div>`).join('')}
          </div>
          <div class="panel" role="tabpanel" aria-live="polite">${art({ color: '#b9da8f', iconName: 'leaf', seed: 'panel' })}<div class="panel-host">${panel(themes[0])}</div></div>
        </div>
      </div>` : ''}

      ${mss.length ? `
      <div class="split2" id="current">
        <aside class="side"><span class="kicker">Current research</span><h2>Manuscript <em>under review</em></h2></aside>
        <div>${mss.map((m) => `
          <article class="fade-up">
            <span class="pill sun"><span class="dot"></span>${esc(m.status || 'Under review')}${has(m.journal) ? ` · ${esc(m.journal)}` : ''}</span>
            <h3 class="ms-title">${esc(m.title)}</h3>
            ${has(m.authors) ? `<p class="ms-authors">${boldMe(d, m.authors)}</p>` : ''}
            ${has(m.what) ? `<div class="label">The question</div><p class="lead-text">${fmt(m.what)}</p>` : ''}
            ${list(m.how).length ? `<div class="label" style="margin-top:34px">How it was studied</div>
            <div class="stepper" style="--n:${list(m.how).length}">${list(m.how).map((h, i) => `<div class="step" style="--i:${i}"><small>${String(i + 1).padStart(2, '0')}</small><b>${esc(h.step)}</b>${has(h.detail) ? `<span>${fmt(h.detail)}</span>` : ''}</div>`).join('')}</div>` : ''}
            ${list(m.keywords).length ? `<div class="keywords">${list(m.keywords).map((k) => `<span>${esc(k)}</span>`).join('')}</div>` : ''}
            ${has(m.note) ? `<p class="note">${icon('graduation-cap')}${fmt(m.note)}</p>` : ''}
          </article>`).join('<hr style="border:0;border-top:1px solid var(--line);margin:48px 0">')}
        </div>
      </div>` : ''}

      ${pubs.length ? `
      <div class="split2" id="publications">
        <aside class="side"><span class="kicker">Publications</span><h2>Peer-reviewed <em>papers</em></h2></aside>
        <div class="lrows">${pubs.map((b) => {
          const url = has(b.doi) ? `https://doi.org/${String(b.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//, '')}` : b.url;
          return `<${has(url) ? `a class="lrow fade-up" href="${esc(url)}" target="_blank" rel="noopener"` : 'div class="fade-up"'}><span class="k">${esc(b.type || 'Article')}</span><div><h4>${esc(b.title)}</h4><span class="sub">${boldMe(d, b.authors || '')}${has(b.journal) ? ` · <i>${esc(b.journal)}</i>` : ''}</span></div><span class="y">${esc(b.year || '')}</span></${has(url) ? 'a' : 'div'}>`;
        }).join('')}</div>
      </div>` : ''}

      ${outputs.length ? `
      <div class="split2" id="outputs">
        <aside class="side"><span class="kicker">Outputs</span><h2>Reports, plans <em>&amp; data</em></h2><p>Applied research outputs prepared for government, development partners and institutions.</p></aside>
        <div class="lrows">${outputs.map((o) => {
          const p = byId(projects, o.project);
          const tag = p ? `a class="lrow fade-up" href="${projectHref(p)}"` : 'div class="fade-up"';
          return `<${tag}><span class="k">${esc(o.type)}</span><div><h4>${esc(o.title)}</h4><span class="sub">${esc(o.role || '')}</span></div><span class="y">${esc(o.year || '')}</span></${p ? 'a' : 'div'}>`;
        }).join('')}</div>
      </div>` : ''}

      ${methods.length ? `
      <div class="split2" id="methods">
        <aside class="side"><span class="kicker">Toolbox</span><h2>Methods <em>&amp; tools</em></h2></aside>
        <dl class="dl">${methods.map((m) => `<div class="fade-up"><dt>${esc(m.group)}</dt><dd>${list(m.items).map((x) => `<span>${esc(x)}</span>`).join('')}</dd></div>`).join('')}</dl>
      </div>` : ''}
    </div>
  </section>
  ${cta(d)}`;

  return {
    html,
    after() {
      const tabs = [...document.querySelectorAll('.explorer .row')];
      const host = document.querySelector('.panel-host');
      const select = (btn) => {
        const i = +btn.dataset.i;
        const mobile = matchMedia('(max-width: 900px)').matches;
        const already = btn.classList.contains('active');
        tabs.forEach((b) => { const on = b === btn && !(mobile && already); b.classList.toggle('active', on); b.setAttribute('aria-selected', String(on)); });
        if (host && !mobile) host.innerHTML = panel(themes[i]);
      };
      tabs.forEach((b) => {
        b.addEventListener('click', () => select(b));
        b.addEventListener('mouseenter', () => { if (!matchMedia('(max-width: 900px)').matches && !b.classList.contains('active')) select(b); });
      });
      const target = location.hash.match(/^#theme-(.+)$/);
      if (target) { const b = document.getElementById(`theme-${target[1]}`); if (b) { select(b); setTimeout(() => b.scrollIntoView({ block: 'center' }), 50); } }
    },
  };
}

/* ================================================================ PROJECTS */
export function projects(d) {
  const all = list(d.projects);
  const id = params.get('id');
  if (id) return projectDetail(d, id);
  const cats = categories(d);
  const html = `
  ${hero(d, { page: 'projects', crumbs: [{ label: d.pages?.projects?.title || 'Projects' }] })}
  <section class="section tight">
    <div class="wrap">
      ${cats.length > 1 ? `<div class="filters fade-up" role="group" aria-label="Filter projects">
        <button class="chip" data-cat="*" aria-pressed="true">All <sup>${all.length}</sup></button>
        ${cats.map((c) => `<button class="chip" data-cat="${esc(c)}" aria-pressed="false">${esc(c)} <sup>${all.filter((p) => p.category === c).length}</sup></button>`).join('')}
      </div>` : ''}
      <div class="pgrid">${all.map((p, i) => projectCard(d, p, { wide: i === 0, i })).join('')}</div>
    </div>
  </section>
  ${cta(d)}`;
  return { html, after() { filters(document.querySelector('.filters'), document.querySelector('.pgrid')); } };
}

function projectDetail(d, id) {
  const all = list(d.projects);
  const i = all.findIndex((p) => p.id === id);
  if (i < 0) return notFound(d, 'This project could not be found.');
  const p = all[i];
  const cats = categories(d);
  const folder = projectFolder(p.id);
  const themes = list(d.research?.themes).filter((t) => list(p.themes).includes(t.id));
  const roles = rolesForProject(d, p.id);
  const site = byId(d.field_sites, p.site);
  const meta = [
    ['My role', p.role], ['Period', p.period], ['Location', p.location],
    ...list(p.partners).map((x) => [x.role, x.name]),
  ].filter(([, v]) => has(v));

  const html = `
  ${hero(d, {
    page: 'projects', detail: true, title: p.title, lead: p.summary,
    crumbs: [{ label: 'Projects', href: 'projects.html' }, { label: p.short_title || p.title }],
    photo: `${folder}/cover|${folder}/1`, artOpts: { color: catColor(p.category, cats), iconName: catIcon(p.category), seed: p.id },
    extra: `<div class="hero-meta fade-up" style="--d:.45s">${has(p.status) ? `<span class="pill ${/ongoing/i.test(p.status) ? '' : 'sun'}"><span class="dot"></span>${esc(p.status)}</span>` : ''}${has(p.category) ? `<span class="pill">${esc(p.category)}</span>` : ''}</div>`,
  })}
  <section class="section tight">
    <div class="wrap">
      <dl class="meta-strip fade-up">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </div>
  </section>
  <section class="section tight">
    <div class="wrap">
      ${list(p.scope).length ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Scope</span><h2>What the project <em>covers</em></h2></aside>
        <ol class="scope">${list(p.scope).map((s) => `<li class="fade-up">${fmt(s)}</li>`).join('')}</ol>
      </div>` : ''}
      ${list(p.contributions).length || list(p.methods).length ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Contribution</span><h2>My <em>role</em></h2><p>${esc(p.role || '')}</p></aside>
        <div>
          ${list(p.contributions).length ? `<ul class="leafs">${list(p.contributions).map((c) => `<li class="fade-up">${fmt(c)}</li>`).join('')}</ul>` : ''}
          ${list(p.methods).length ? `<div class="label" style="margin-top:28px">Approach</div><div class="inline-tags fade-up">${list(p.methods).map((m) => `<span>${esc(m)}</span>`).join('')}</div>` : ''}
          ${themes.length ? `<div class="label" style="margin-top:28px">Research themes</div><div class="tagline fade-up">${themes.map((t) => `<span><a class="ulink" href="research.html#theme-${esc(t.id)}">${esc(t.title)}</a></span>`).join('')}</div>` : ''}
        </div>
      </div>` : ''}
      ${gallerySection('From the <em>field</em>', folder, p.captions)}
      ${site || roles.length ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Where</span><h2>${esc(site?.name || p.location || 'Location')}</h2>${roles.length ? `<p>Part of my role as ${roles.map((r) => `<a class="inline" href="${roleHref(r)}">${esc(r.role)}, ${esc(r.org_short || r.org)}</a>`).join(' and ')}.</p>` : ''}</aside>
        ${site ? `<div class="mapbox mini-map fade-up"><div class="map" id="mini-map"></div></div>` : '<div></div>'}
      </div>` : ''}
    </div>
  </section>
  ${pager(all[i - 1], all[i + 1], projectHref, (x) => x.short_title || x.title, 'project')}
  ${cta(d)}`;

  return {
    html, title: p.short_title || p.title,
    async after() {
      fillGallery(d);
      if (site) buildMap(document.getElementById('mini-map'), d.field_sites, { active: site.id, interactive: false });
    },
  };
}

/* ================================================================ EXPERIENCE */
export function experience(d) {
  const id = params.get('id');
  if (id) return roleDetail(d, id);
  const roles = list(d.experience);
  const sites = list(d.field_sites);
  const links = {};
  sites.forEach((s) => {
    const r = roles.find((e) => e.site === s.id);
    const p = list(d.projects).find((x) => x.site === s.id);
    if (r) links[s.id] = roleHref(r); else if (p) links[s.id] = projectHref(p);
  });
  let lastYear = null;
  const html = `
  ${hero(d, { page: 'experience', crumbs: [{ label: d.pages?.experience?.title || 'Experience' }] })}
  <section class="section tight">
    <div class="wrap exp">
      ${sites.length ? `<div class="mapbox fade-up"><div class="map" id="map"></div><div class="map-legend"><span><i></i>Study landscape</span><span><i class="base"></i>Current base</span></div></div>` : '<div></div>'}
      <div class="tl">
        ${roles.map((e) => {
          const y = yearOf(e.start);
          const yh = y !== lastYear ? `<div class="tl-year fade-up">${y || ''}</div>` : '';
          lastYear = y;
          return `${yh}<a class="role fade-up" href="${roleHref(e)}" ${has(e.site) ? `data-site="${esc(e.site)}"` : ''}>
            <h3>${esc(e.role)}</h3><span class="when">${when(e)}</span>
            <span class="org">${esc(e.org_short && e.org_short !== e.org ? e.org : e.org)}${has(e.location) ? ` · ${esc(e.location)}` : ''}</span>
            ${has(e.summary) ? `<p class="sum">${fmt(e.summary).replace(/<a [^>]*>|<\/a>/g, '')}</p>` : ''}
            <span class="go">${arrow()}</span>
          </a>`;
        }).join('')}
      </div>
    </div>
  </section>
  ${cta(d)}`;
  return {
    html,
    async after() {
      const items = [...document.querySelectorAll('.tl .role')];
      const map = await buildMap(document.getElementById('map'), sites, {
        links,
        onHover: (sid) => items.forEach((it) => it.classList.toggle('hl', sid !== null && it.dataset.site === sid)),
      });
      items.forEach((it) => {
        it.addEventListener('mouseenter', () => map?.highlight(it.dataset.site));
        it.addEventListener('mouseleave', () => map?.highlight(null));
      });
    },
  };
}

function roleDetail(d, id) {
  const roles = list(d.experience);
  const i = roles.findIndex((e) => e.id === id);
  if (i < 0) return notFound(d, 'This role could not be found.');
  const e = roles[i];
  const folder = roleFolder(e.id);
  const projs = list(e.projects).map((pid) => byId(d.projects, pid)).filter(Boolean);
  const site = byId(d.field_sites, e.site);
  const photo = [`${folder}/cover`, `${folder}/1`, ...projs.flatMap((p) => [`${projectFolder(p.id)}/cover`, `${projectFolder(p.id)}/1`])].join('|');
  const meta = [
    ['Organisation', e.org], ['Division', e.unit], ['Period', `${e.start}${has(e.end) && e.end !== e.start ? ` – ${e.end}` : ''}`],
    ['Duration', duration(e.start, e.end)], ['Location', e.location], ['Supervisor', e.supervisor],
  ].filter(([, v]) => has(v));

  const html = `
  ${hero(d, {
    page: 'experience', detail: true, title: e.role, lead: e.summary,
    crumbs: [{ label: 'Experience', href: 'experience.html' }, { label: `${e.role}, ${e.org_short || e.org}` }],
    photo, artOpts: { color: '#b9da8f', iconName: 'briefcase', seed: e.id },
    extra: `<div class="hero-meta fade-up" style="--d:.45s"><span class="pill">${icon('building-2')}${linkify(e.url, esc(e.org_short || e.org))}</span><span class="pill">${icon('calendar')}${when(e)}</span></div>`,
  })}
  <section class="section tight">
    <div class="wrap"><dl class="meta-strip fade-up">${meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
  </section>
  <section class="section tight">
    <div class="wrap">
      ${list(e.responsibilities).length ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Responsibilities</span><h2>What I <em>did</em></h2></aside>
        <ol class="scope">${list(e.responsibilities).map((r) => `<li class="fade-up">${fmt(r)}</li>`).join('')}</ol>
      </div>` : ''}
      ${projs.length ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Projects</span><h2>Work in <em>this role</em></h2></aside>
        <div class="rel">${projs.map((p, k) => projectCard(d, p, { i: k })).join('')}</div>
      </div>` : ''}
      ${gallerySection('At <em>work</em>', folder, e.captions)}
      ${site ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Where</span><h2>${esc(site.name)}</h2><p>${esc(site.label || '')}</p></aside>
        <div class="mapbox mini-map fade-up"><div class="map" id="mini-map"></div></div>
      </div>` : ''}
    </div>
  </section>
  ${pager(roles[i - 1], roles[i + 1], roleHref, (x) => `${x.role}, ${x.org_short || x.org}`, 'role')}
  ${cta(d)}`;
  return {
    html, title: `${e.role}, ${e.org_short || e.org}`,
    async after() {
      fillGallery(d);
      if (site) buildMap(document.getElementById('mini-map'), d.field_sites, { active: site.id, interactive: false });
    },
  };
}

/* ================================================================ EDUCATION */
export function education(d) {
  const edu = list(d.education), awards = list(d.awards), training = list(d.training);
  const SHOW = 6;
  const html = `
  ${hero(d, { page: 'education', crumbs: [{ label: d.pages?.education?.title || 'Education' }] })}
  <section class="section">
    <div class="wrap">
      ${edu.map((e) => `
      <div class="split2">
        <aside class="side"><span class="kicker">Degree</span><h2>${esc(e.period || '')}</h2></aside>
        <div class="degree">
          <h3 class="split">${splitWords(e.degree)}</h3>
          <p class="inst fade-up">${linkify(e.url, esc(e.institution), 'ulink')}</p>
          ${list(e.details).length ? `<div class="tagline fade-up">${list(e.details).map((x) => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
          ${has(e.dissertation) ? `<div class="label" style="margin-top:36px">Dissertation</div><p class="lead-text fade-up"><a class="inline" href="research.html#current">${esc(e.dissertation)}</a></p>` : ''}
          ${list(e.coursework).length ? `<div class="label" style="margin-top:36px">Core coursework</div><ul class="course-list fade-up">${list(e.coursework).map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
        </div>
      </div>`).join('')}

      ${awards.length ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Recognition</span><h2>Honours <em>&amp; awards</em></h2></aside>
        <div class="lrows icons">${awards.map((a) => `<div class="fade-up"><span class="ic">${icon(a.icon || 'award')}</span><div><h4>${esc(a.title)}</h4><span class="sub">${esc(a.org || '')}</span></div><span class="y">${esc(a.year || '')}</span></div>`).join('')}</div>
      </div>` : ''}

      ${training.length ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Professional development</span><h2>Training <em>&amp; courses</em></h2></aside>
        <div>
          <div class="lrows" id="training">${training.map((t, i) => `<div class="fade-up ${i >= SHOW ? 'collapsed' : ''}"><span class="k">${esc(t.kind || 'Course')}</span><div><h4>${esc(t.title)}</h4><span class="sub">${esc(t.provider || '')}</span></div><span></span></div>`).join('')}</div>
          ${training.length > SHOW ? `<button class="toggle" data-target="training">Show all ${training.length} ${icon('arrow-right')}</button>` : ''}
        </div>
      </div>` : ''}
    </div>
  </section>
  ${cta(d)}`;
  return {
    html,
    after() {
      document.querySelectorAll('.toggle[data-target]').forEach((b) => b.addEventListener('click', () => {
        document.getElementById(b.dataset.target)?.querySelectorAll('.collapsed').forEach((x) => { x.classList.remove('collapsed'); x.classList.add('in'); });
        b.remove();
      }));
    },
  };
}

/* ================================================================ CONTACT */
export function contact(d) {
  const c = d.contact || {}, p = d.profile || {};
  const email = c.email || (list(p.links).find((l) => /^mailto:/.test(l.url))?.url || '').replace('mailto:', '');
  const links = list(p.links).filter((l) => has(l.url) && !/^mailto:/.test(l.url));
  const base = list(d.field_sites).find((s) => s.kind === 'base');
  const html = `
  ${hero(d, { page: 'contact', crumbs: [{ label: d.pages?.contact?.title || 'Contact' }] })}
  <section class="section">
    <div class="wrap">
      <h2 class="contact-big split">${splitWords(c.heading || 'Get in touch')}</h2>
      ${has(c.text) ? `<p class="lead-text fade-up" style="margin-top:22px">${fmt(c.text)}</p>` : ''}
      ${has(email) ? `<div class="email-row fade-up"><a class="email-big" href="mailto:${esc(email)}">${esc(email)}</a><button class="copy" data-copy="${esc(email)}">${icon('clipboard-list')} Copy</button></div>` : ''}
      <div class="split2" style="margin-top:clamp(56px,7vw,96px)">
        <aside class="side"><span class="kicker">Connect</span><h2>Find me <em>online</em></h2></aside>
        <div class="contact-links">
          ${has(email) ? `<a class="fade-up" href="mailto:${esc(email)}">${icon('mail')} Email${icon('arrow-up-right', 'arrow')}</a>` : ''}
          ${links.map((l) => `<a class="fade-up" href="${esc(l.url)}"${ext(l.url)}>${icon(l.icon)} ${esc(l.label)}${icon('arrow-up-right', 'arrow')}</a>`).join('')}
        </div>
      </div>
      ${list(c.open_to).length ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Availability</span><h2>Open <em>to</em></h2></aside>
        <ul class="leafs" style="font-size:1.15rem">${list(c.open_to).map((x) => `<li class="fade-up">${esc(x)}</li>`).join('')}</ul>
      </div>` : ''}
      ${base ? `
      <div class="split2">
        <aside class="side"><span class="kicker">Based in</span><h2>${esc(p.location || base.name)}</h2></aside>
        <div class="mapbox mini-map fade-up"><div class="map" id="mini-map"></div></div>
      </div>` : ''}
    </div>
  </section>`;
  return {
    html,
    after() {
      document.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(b.dataset.copy); toast('Email copied to clipboard'); } catch { location.href = `mailto:${b.dataset.copy}`; }
      }));
      if (base) buildMap(document.getElementById('mini-map'), d.field_sites, { active: base.id, interactive: false });
    },
  };
}

/* ================================================================ 404 */
export function notFound(d, msg = 'The page you were looking for does not exist.') {
  return {
    title: 'Not found',
    html: `${hero(d, { page: 'about', title: 'Lost in the forest', lead: msg, cover: d.pages?.about?.cover,
      extra: '<div class="home-actions fade-up" style="--d:.5s"><a class="btn btn-solid" href="index.html">Back to home</a><a class="btn btn-line" href="projects.html">See projects</a></div>' })}`,
  };
}

export { hydrateMedia, reveal };
