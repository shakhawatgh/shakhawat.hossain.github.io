// Renders the whole site from content.yml.
// You should not need to edit this file to update content. Edit content.yml instead.
import { load } from './vendor/js-yaml.mjs';
import { ICONS } from './icons.js';

const CONTENT_URL = 'content.yml';

/* ------------------------------------------------------------------ helpers */
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const has = (v) => (Array.isArray(v) ? v.length > 0 : v !== undefined && v !== null && String(v).trim() !== '');
const list = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const safeUrl = (u) => {
  const s = String(u ?? '').trim();
  return /^(https?:|mailto:|tel:|#|assets\/|\.\/|[\w-]+\.(pdf|html|jpg|png|webp)$)/i.test(s) ? s : '';
};
// Escapes text, then allows [label](url) links and **bold**.
const fmt = (t) => esc(t)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) => {
    const u = safeUrl(url.replace(/&amp;/g, '&'));
    if (!u) return label;
    const ext = /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : '';
    return `<a href="${esc(u)}"${ext}>${label}</a>`;
  })
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const icon = (name, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[name] || ICONS.leaf}</svg>`;
const extAttrs = (url) => (/^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '');
const linkify = (url, inner, cls = '') => {
  const u = safeUrl(url);
  return u ? `<a class="${cls}" href="${esc(u)}"${extAttrs(u)}>${inner}</a>` : inner;
};

/* ------------------------------------------------------------------ sections */
function heroSection(d, contours) {
  const p = d.profile || {};
  const links = list(p.links).filter((l) => has(l.url));
  const email = links.find((l) => /^mailto:/.test(l.url));
  const others = links.filter((l) => l !== email);
  const glance = list(d.highlights);
  const news = list(d.news);
  const org = has(p.organization) ? linkify(p.organization_url, esc(p.organization_short || p.organization)) : '';

  return `
  <section class="hero" id="home" data-nav="">
    <div class="hero-contours" aria-hidden="true">${contours}</div>
    <div class="container">
      <div class="hero-grid">
        <div class="hero-text reveal">
          ${has(d.contact?.text) ? `<div class="hero-kicker"><span class="dot"></span>Open to research collaborations</div>` : ''}
          <h1>${esc(p.name)}</h1>
          ${has(p.role) ? `<p class="hero-role">${esc(p.role)}</p>` : ''}
          <p class="hero-affil">
            ${has(p.position) ? `<span>${icon('briefcase')}${esc(p.position)}${org ? ', ' + org : ''}</span>` : ''}
            ${has(p.location) ? `<span>${icon('map-pin')}${esc(p.location)}</span>` : ''}
          </p>
          ${has(p.tagline) ? `<p class="hero-tagline">${fmt(p.tagline)}</p>` : ''}
          <div class="hero-actions">
            ${email ? `<a class="btn btn-primary" href="${esc(email.url)}">${icon('mail')}Get in touch</a>` : ''}
            ${has(p.cv) ? `<a class="btn btn-ghost" href="${esc(safeUrl(p.cv))}" target="_blank" rel="noopener">${icon('download')}Download CV</a>` : ''}
            ${others.length ? `<div class="icon-links">${others.map((l) => `
              <a class="icon-link" href="${esc(safeUrl(l.url))}"${extAttrs(l.url)} aria-label="${esc(l.label)}" title="${esc(l.label)}">${icon(l.icon)}</a>`).join('')}</div>` : ''}
          </div>
        </div>
        ${has(p.photo) ? `
        <div class="portrait reveal">
          <div class="portrait-frame"><img src="${esc(p.photo)}" alt="Portrait of ${esc(p.name)}" width="360" height="450" fetchpriority="high"></div>
          ${has(p.unit) ? `<div class="portrait-badge"><span class="badge-icon">${icon('trees')}</span><span><strong>${esc(p.organization_short || p.organization)}</strong><small>${esc(p.unit)}</small></span></div>` : ''}
        </div>` : ''}
      </div>
      ${glance.length ? `
      <div class="glance stagger" role="list">
        ${glance.map((g) => `<div class="glance-item" role="listitem"><div class="glance-value" data-count="${esc(g.value)}">${esc(g.value)}</div><div class="glance-label">${esc(g.label)}</div></div>`).join('')}
      </div>` : ''}
      ${news.length ? `
      <ul class="news reveal" aria-label="News">
        ${news.map((n) => `<li><time>${esc(n.date)}</time><span>${has(n.url) ? linkify(n.url, fmt(n.text)) : fmt(n.text)}</span></li>`).join('')}
      </ul>` : ''}
    </div>
  </section>`;
}

function aboutSection(d) {
  const p = d.profile || {};
  if (!has(p.bio)) return '';
  return `
  <section class="section" id="about" data-nav="About">
    <div class="container about-grid">
      <div class="section-head reveal">
        <span class="eyebrow">About</span>
        <h2 class="section-title">Grounded in the field, <em>informed from space.</em></h2>
      </div>
      <p class="about-text reveal">${fmt(p.bio)}</p>
    </div>
  </section>`;
}

function researchSection(d, contours) {
  const r = d.research || {};
  const interests = list(r.interests);
  const ap = r.approach || {};
  const steps = list(ap.steps);
  const mss = list(d.manuscripts_under_review);
  const pubs = list(d.publications);
  if (!interests.length && !steps.length && !mss.length && !pubs.length) return '';
  const me = d.profile?.name || '';
  const boldMe = (a) => (me ? esc(a).replace(esc(me), `<b>${esc(me)}</b>`) : esc(a));
  const [titleA, ...titleB] = String(ap.title || '').split(' ');

  return `
  <section class="section" id="research" data-nav="Research">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">Research</span>
        <h2 class="section-title">Research <em>interests</em></h2>
        ${has(r.intro) ? `<p class="section-lead">${fmt(r.intro)}</p>` : ''}
      </div>

      ${interests.length ? `
      <div class="block">
        <div class="interests stagger">
          ${interests.map((i) => `
          <article class="interest">
            <div class="interest-icon">${icon(i.icon)}</div>
            <h3>${esc(i.title)}</h3>
            ${has(i.text) ? `<p>${fmt(i.text)}</p>` : ''}
          </article>`).join('')}
        </div>
      </div>` : ''}

      ${steps.length ? `
      <div class="block">
        <div class="approach reveal">
          <div class="approach-contours" aria-hidden="true">${contours}</div>
          <div class="approach-head">
            <h3>${esc(titleA)} <em>${esc(titleB.join(' '))}</em></h3>
            ${has(ap.subtitle) ? `<p>${fmt(ap.subtitle)}</p>` : ''}
          </div>
          <ol class="flow stagger" style="--n:${steps.length}">
            ${steps.map((s, i) => `
            <li class="flow-step">
              <div class="flow-node">${icon(s.icon)}<span class="flow-num">${i + 1}</span></div>
              <div><h4>${esc(s.title)}</h4>${has(s.text) ? `<p>${fmt(s.text)}</p>` : ''}</div>
            </li>`).join('')}
          </ol>
        </div>
      </div>` : ''}

      ${mss.length ? `
      <div class="block" id="manuscripts">
        <h3 class="subhead reveal">Manuscript${mss.length > 1 ? 's' : ''} under review</h3>
        ${mss.map((m) => `
        <article class="ms reveal">
          <div class="ms-body">
            <div class="ms-meta">
              <span class="status">${esc(m.status || 'Under review')}</span>
              ${has(m.journal) ? `<span><i>${esc(m.journal)}</i></span>` : ''}
            </div>
            <h3>${esc(m.title)}</h3>
            ${has(m.authors) ? `<p class="ms-authors">${boldMe(m.authors)}</p>` : ''}
            ${has(m.what) ? `<div class="ms-label">What</div><p class="ms-what">${fmt(m.what)}</p>` : ''}
            ${list(m.how).length ? `
            <div class="ms-label">How</div>
            <div class="pipeline">
              ${list(m.how).map((h) => `
              <div class="pipe">
                <span class="pipe-icon">${icon(h.icon || 'arrow-right')}</span>
                <div><strong>${esc(h.step)}</strong>${has(h.detail) ? `<span>${fmt(h.detail)}</span>` : ''}</div>
              </div>`).join('')}
            </div>` : ''}
            ${list(m.keywords).length ? `<div class="tags">${list(m.keywords).map((k) => `<span class="tag">${esc(k)}</span>`).join('')}</div>` : ''}
            ${has(m.note) ? `<p class="ms-note">${icon('graduation-cap')}${fmt(m.note)}</p>` : ''}
          </div>
          <figure class="ms-figure" aria-hidden="true">
            <img src="assets/img/lulc-mosaic.svg" alt="" loading="lazy">
            <figcaption>Illustrative land-cover raster
              <span class="legend"><span><i style="background:#24563b"></i>Tree</span><span><i style="background:#a9c98a"></i>Grass</span><span><i style="background:#c9c4b8"></i>Built-up</span><span><i style="background:#5f9fb0"></i>Water</span></span>
            </figcaption>
          </figure>
        </article>`).join('')}
      </div>` : ''}

      ${pubs.length ? `
      <div class="block" id="publications">
        <h3 class="subhead reveal">Publications</h3>
        <ol class="pubs reveal">
          ${pubs.map((b) => {
            const url = has(b.doi) ? `https://doi.org/${String(b.doi).replace(/^https?:\/\/(dx\.)?doi\.org\//, '')}` : b.url;
            return `
          <li class="pub">
            <span class="pub-year">${esc(b.year || '')}</span>
            <div>
              <h4>${esc(b.title)}</h4>
              <p>${boldMe(b.authors || '')}${has(b.journal) ? ` · <i>${esc(b.journal)}</i>` : ''}${has(b.type) ? ` · ${esc(b.type)}` : ''}</p>
            </div>
            ${has(url) ? linkify(url, `${has(b.doi) ? 'DOI' : 'Link'} ${icon('arrow-up-right')}`, 'pub-link') : '<span></span>'}
          </li>`;
          }).join('')}
        </ol>
      </div>` : ''}
    </div>
  </section>`;
}

function experienceSection(d) {
  const items = list(d.experience);
  if (!items.length) return '';
  const sites = list(d.field_sites);
  const showFirst = Number(d.settings?.experience_show_first) || 6;
  return `
  <section class="section" id="experience" data-nav="Experience">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">Experience</span>
        <h2 class="section-title">Research <em>across landscapes</em></h2>
        <p class="section-lead">From mangrove coasts and hill forests to city streets. Each pin marks a landscape where I have worked.</p>
      </div>
      <div class="exp-grid">
        ${sites.length ? `
        <div class="map-card reveal">
          <div class="map-wrap" id="map"><div class="map-tip" role="tooltip"></div></div>
          <div class="map-legend"><span><i></i>Study landscape</span><span><i class="base"></i>Current base</span></div>
        </div>` : ''}
        <div>
        <ol class="timeline">
          ${items.map((e, idx) => `
          <li class="tl-item reveal${idx >= showFirst ? ' is-collapsed' : ''}" ${has(e.site) ? `data-site="${esc(e.site)}"` : ''} tabindex="-1">
            <div class="tl-card">
              <div class="tl-top"><h3 class="tl-role">${esc(e.role)}</h3><span class="tl-date">${esc(e.start)}${has(e.end) && e.end !== e.start ? ` – ${esc(e.end)}` : ''}</span></div>
              <p class="tl-org">${linkify(e.url, esc(e.org_short && e.org_short !== e.org ? e.org : e.org))}${has(e.location) ? ` <span class="loc">· ${esc(e.location)}</span>` : ''}</p>
              ${has(e.project) ? `<p class="tl-project">${fmt(e.project)}</p>` : ''}
              ${list(e.points).length ? `<ul class="tl-points">${list(e.points).map((pt) => `<li>${fmt(pt)}</li>`).join('')}</ul>` : ''}
              ${list(e.tags).length ? `<div class="tags">${list(e.tags).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
            </div>
          </li>`).join('')}
        </ol>
        ${items.length > showFirst ? `<button class="more-btn" data-expand="timeline" aria-expanded="false">${icon('calendar')}Show ${items.length - showFirst} earlier roles</button>` : ''}
        </div>
      </div>
    </div>
  </section>`;
}

function gallerySection(d) {
  const g = list(d.gallery);
  if (!g.length) return '';
  return `
  <section class="section" id="gallery" data-nav="Field">
    <div class="container">
      <div class="section-head reveal"><span class="eyebrow">From the field</span><h2 class="section-title">Field <em>notes</em></h2></div>
      <div class="gallery stagger">
        ${g.map((x) => `<figure><img src="${esc(x.image)}" alt="${esc(x.caption || '')}" loading="lazy">${has(x.caption) ? `<figcaption>${esc(x.caption)}</figcaption>` : ''}</figure>`).join('')}
      </div>
    </div>
  </section>`;
}

function leadershipSection(d) {
  const items = list(d.leadership);
  if (!items.length) return '';
  return `
  <section class="section" id="leadership" data-nav="Leadership">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">Leadership &amp; outreach</span>
        <h2 class="section-title">Beyond <em>the lab</em></h2>
      </div>
      <div class="lead-grid stagger">
        ${items.map((l) => `
        <article class="lead" ${has(l.site) ? `data-site="${esc(l.site)}"` : ''}>
          <span class="lead-icon">${icon(l.icon || 'users')}</span>
          <div>
            <h3>${esc(l.title)}</h3>
            <p class="meta">${esc(l.org || '')}${has(l.period) ? ` · ${esc(l.period)}` : ''}</p>
            ${has(l.text) ? `<p>${fmt(l.text)}</p>` : ''}
          </div>
        </article>`).join('')}
      </div>
    </div>
  </section>`;
}

function cgpaRing(details) {
  for (const t of list(details)) {
    const m = String(t).match(/([\d.]+)\s*\/\s*([\d.]+)/);
    if (m) {
      const v = parseFloat(m[1]), max = parseFloat(m[2]);
      if (!(v > 0 && max > 0)) continue;
      const C = 2 * Math.PI * 32;
      return { text: t, svg: `<svg class="cgpa-ring" viewBox="0 0 80 80" aria-hidden="true"><circle class="track" cx="40" cy="40" r="32"/><circle class="val" cx="40" cy="40" r="32" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${C.toFixed(1)}" data-offset="${(C * (1 - v / max)).toFixed(1)}"/><text x="40" y="46" text-anchor="middle">${esc(m[1])}</text></svg>` };
    }
  }
  return null;
}

function educationSection(d) {
  const edu = list(d.education), awards = list(d.awards), training = list(d.training);
  const trainFirst = Number(d.settings?.training_show_first) || 6;
  if (!edu.length && !awards.length && !training.length) return '';
  return `
  <section class="section" id="education" data-nav="Education">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">Education &amp; honours</span>
        <h2 class="section-title">Learning <em>&amp; recognition</em></h2>
      </div>
      <div class="edu-grid">
        <div>
          ${edu.map((e) => {
            const ring = cgpaRing(e.details);
            const rest = list(e.details).filter((t) => !ring || t !== ring.text);
            return `
          <article class="edu-card reveal">
            <span class="crest">${icon('graduation-cap')}</span>
            <h3>${esc(e.degree)}</h3>
            <p class="inst">${linkify(e.url, esc(e.institution))}</p>
            ${has(e.period) ? `<p class="period">${esc(e.period)}</p>` : ''}
            ${ring ? `<div class="cgpa">${ring.svg}<div><strong>${esc(ring.text)}</strong>${rest.length ? `<div class="edu-stats" style="margin:8px 0 0">${rest.map((t) => `<span class="edu-stat">${esc(t)}</span>`).join('')}</div>` : ''}</div></div>`
              : rest.length ? `<div class="edu-stats">${rest.map((t) => `<span class="edu-stat">${esc(t)}</span>`).join('')}</div>` : ''}
            ${list(e.coursework).length ? `<div class="ms-label">Core coursework</div><div>${list(e.coursework).map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>` : ''}
          </article>`;
          }).join('')}
        </div>
        ${awards.length ? `
        <div class="reveal">
          <h3 class="subhead">Honours &amp; awards</h3>
          <ul class="list-clean">
            ${awards.map((a) => `<li><span class="li-icon">${icon(a.icon || 'award')}</span><div><strong>${esc(a.title)}</strong>${has(a.org) ? `<span>${esc(a.org)}${has(a.year) ? ` · ${esc(a.year)}` : ''}</span>` : ''}</div></li>`).join('')}
          </ul>
        </div>` : ''}
      </div>
      ${training.length ? `
      <div class="training reveal">
        <h3 class="subhead">Professional training</h3>
        <ul class="training-list">
          ${training.map((t, idx) => `<li${idx >= trainFirst ? ' class="is-collapsed"' : ''}><strong>${esc(t.title)}</strong>${has(t.provider) ? `<span>${esc(t.provider)}</span>` : ''}</li>`).join('')}
        </ul>
        ${training.length > trainFirst ? `<button class="more-btn" data-expand="training-list" aria-expanded="false">${icon('book-open')}Show all ${training.length} trainings</button>` : ''}
      </div>` : ''}
    </div>
  </section>`;
}

function skillsSection(d) {
  const groups = list(d.skills), langs = list(d.languages);
  if (!groups.length) return '';
  return `
  <section class="section" id="skills" data-nav="Toolbox">
    <div class="container">
      <div class="section-head reveal">
        <span class="eyebrow">Methods &amp; tools</span>
        <h2 class="section-title">Research <em>toolbox</em></h2>
      </div>
      <div class="skills-grid stagger">
        ${groups.map((g) => `
        <div class="skill">
          <div class="skill-head"><span class="s-icon">${icon(g.icon || 'wrench')}</span><h3>${esc(g.group)}</h3></div>
          <div>${list(g.items).map((i) => `<span class="chip">${esc(i)}</span>`).join('')}</div>
        </div>`).join('')}
      </div>
      ${langs.length ? `<div class="langs reveal">${icon('languages')}${langs.map((l) => `<span><b>${esc(l.name)}</b> · ${esc(l.level)}</span>`).join('')}</div>` : ''}
    </div>
  </section>`;
}

function footer(d, contours) {
  const p = d.profile || {}, c = d.contact || {};
  const links = list(p.links).filter((l) => has(l.url));
  const email = c.email || (links.find((l) => /^mailto:/.test(l.url))?.url || '').replace('mailto:', '');
  const year = new Date().getFullYear();
  return `
    <div class="footer-contours" aria-hidden="true">${contours}</div>
    <div class="container">
      <div class="contact" id="contact" data-nav="Contact">
        <div class="reveal">
          <span class="eyebrow">Contact</span>
          <h2>${esc(c.heading || 'Get in touch')}</h2>
          ${has(c.text) ? `<p>${fmt(c.text)}</p>` : ''}
          ${has(email) ? `<a class="btn btn-primary" href="mailto:${esc(email)}">${icon('mail')}${esc(email)}</a>` : ''}
        </div>
        <ul class="contact-list reveal">
          ${links.filter((l) => !/^mailto:/.test(l.url)).map((l) => `<li><a href="${esc(safeUrl(l.url))}"${extAttrs(l.url)}>${icon(l.icon)}${esc(l.label)}${icon('arrow-up-right', 'arrow')}</a></li>`).join('')}
          ${has(p.location) ? `<li><div>${icon('map-pin')}${esc(p.location)}</div></li>` : ''}
        </ul>
      </div>
      <div class="footer-bottom">
        <span>© ${year} ${esc(p.name)}${has(d.site?.last_updated) ? ` · Last updated ${esc(d.site.last_updated)}` : ''}</span>
        <a href="#top">Back to top ↑</a>
      </div>
    </div>`;
}

/* ------------------------------------------------------------------ map */
async function buildMap(d) {
  const host = document.getElementById('map');
  if (!host) return;
  const svgText = await fetch('assets/img/bangladesh.svg').then((r) => r.text());
  host.insertAdjacentHTML('afterbegin', svgText);
  const svg = host.querySelector('svg');
  const s = +svg.dataset.scale, tx = +svg.dataset.tx, ty = +svg.dataset.ty;
  const rad = Math.PI / 180;
  const project = (lon, lat) => [s * lon * rad + tx, -s * Math.log(Math.tan(Math.PI / 4 + (lat * rad) / 2)) + ty];
  const g = svg.querySelector('.map-markers');
  const tip = host.querySelector('.map-tip');
  const sites = list(d.field_sites).filter((x) => isFinite(x.lat) && isFinite(x.lon));
  const NS = 'http://www.w3.org/2000/svg';
  const vb = svg.viewBox.baseVal;

  for (const site of sites) {
    const [x, y] = project(+site.lon, +site.lat);
    const m = document.createElementNS(NS, 'g');
    m.setAttribute('class', `marker ${site.kind === 'base' ? 'base' : ''}`);
    m.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    m.setAttribute('tabindex', '0');
    m.setAttribute('role', 'button');
    m.setAttribute('aria-label', `${site.name}: ${site.label || ''}`);
    m.dataset.site = site.id;
    m.innerHTML = `<circle class="halo" r="13"/><circle class="pulse" r="8"/><circle class="dot" r="6"/>`;
    g.appendChild(m);

    const show = () => {
      const box = svg.getBoundingClientRect(), hb = host.getBoundingClientRect();
      tip.innerHTML = `<strong>${esc(site.name)}</strong>${has(site.label) ? `<small>${esc(site.label)}</small>` : ''}`;
      tip.style.left = `${box.left - hb.left + (x / vb.width) * box.width}px`;
      tip.style.top = `${box.top - hb.top + (y / vb.height) * box.height}px`;
      tip.classList.add('show');
      highlight(site.id, true);
    };
    const hide = () => { tip.classList.remove('show'); highlight(null, true); };
    m.addEventListener('mouseenter', show);
    m.addEventListener('focus', show);
    m.addEventListener('mouseleave', hide);
    m.addEventListener('blur', hide);
    m.addEventListener('click', () => {
      const target = document.querySelector(`.tl-item[data-site="${CSS.escape(site.id)}"], .lead[data-site="${CSS.escape(site.id)}"]`);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  let scrollActive = null;
  function highlight(id, fromMap = false) {
    const active = id ?? scrollActive;
    svg.querySelectorAll('.marker').forEach((mk) => mk.classList.toggle('active', mk.dataset.site === active));
    document.querySelectorAll('.tl-item').forEach((it) => it.classList.toggle('hl', fromMap && id != null && it.dataset.site === id));
  }
  // Hover / focus on a role → highlight its pin
  document.querySelectorAll('.tl-item[data-site], .lead[data-site]').forEach((it) => {
    it.addEventListener('mouseenter', () => highlight(it.dataset.site));
    it.addEventListener('mouseleave', () => highlight(null));
  });
  // Scrolling through the timeline → pins follow along
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) if (en.isIntersecting) { scrollActive = en.target.dataset.site; highlight(null); }
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('.tl-item[data-site]').forEach((it) => io.observe(it));
}

/* ------------------------------------------------------------------ behaviour */
function setupNav() {
  const ul = document.getElementById('nav-links');
  const targets = [...document.querySelectorAll('[data-nav]')].filter((s) => s.dataset.nav);
  ul.innerHTML = targets.map((s) => `<li><a href="#${s.id}">${esc(s.dataset.nav)}</a></li>`).join('');
  const toggle = document.querySelector('.nav-toggle');
  const close = () => { ul.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); };
  toggle.addEventListener('click', () => {
    const open = !ul.classList.contains('open');
    ul.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  ul.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

  const links = new Map([...ul.querySelectorAll('a')].map((a) => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      links.forEach((a) => a.classList.remove('active'));
      links.get(en.target.id)?.classList.add('active');
    }
  }, { rootMargin: '-40% 0px -55% 0px' });
  targets.forEach((t) => io.observe(t));

  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function setupExpanders() {
  document.querySelectorAll('.more-btn[data-expand]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const listEl = btn.parentElement.querySelector('.' + btn.dataset.expand);
      listEl?.querySelectorAll('.is-collapsed').forEach((el) => { el.classList.remove('is-collapsed'); el.classList.add('in'); });
      btn.remove();
    });
  });
}

function setupReveal() {
  const els = document.querySelectorAll('.reveal, .stagger');
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add('in');
      en.target.querySelectorAll('.cgpa-ring .val').forEach((c) => { c.style.strokeDashoffset = c.dataset.offset; });
      io.unobserve(en.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((e) => io.observe(e));
}

function showError(err) {
  const main = document.getElementById('main');
  const line = err?.mark ? ` (around line ${err.mark.line + 1})` : '';
  main.innerHTML = `<div class="container"><div class="content-error" role="alert">
    <h2>The page content could not be loaded</h2>
    <p>There is probably a small formatting mistake in <b>content.yml</b>${line}. Check the indentation (spaces only), the dashes in front of list items and the quotes around text that contains a colon.</p>
    <pre>${esc(err?.message || err)}</pre>
    ${location.protocol === 'file:' ? '<p>Note: opening index.html directly from your computer does not work. View the published website instead, or run a local server.</p>' : ''}
  </div></div>`;
  console.error(err);
}

/* ------------------------------------------------------------------ boot */
async function init() {
  let d;
  try {
    const res = await fetch(CONTENT_URL, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Could not load ${CONTENT_URL} (HTTP ${res.status})`);
    d = load(await res.text()) || {};
  } catch (err) { showError(err); return; }

  try {
    let contours = '';
    try { contours = await fetch('assets/img/contours.svg').then((r) => (r.ok ? r.text() : '')); } catch { /* decorative only */ }

    if (has(d.site?.title)) document.title = d.site.title;
    if (has(d.site?.description)) document.querySelector('meta[name="description"]')?.setAttribute('content', d.site.description);
    document.querySelectorAll('[data-bind="profile.name"]').forEach((el) => { el.textContent = d.profile?.name || el.textContent; });

    const main = document.getElementById('main');
    main.innerHTML = [
      heroSection(d, contours),
      aboutSection(d),
      researchSection(d, contours),
      experienceSection(d),
      gallerySection(d),
      leadershipSection(d),
      educationSection(d),
      skillsSection(d),
    ].join('');
    document.getElementById('footer').innerHTML = footer(d, contours);

    setupNav();
    setupExpanders();
    setupReveal();
    await buildMap(d);
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } catch (err) { showError(err); }
}

init();
