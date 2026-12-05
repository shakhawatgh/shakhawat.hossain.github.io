# Shakhawat Hossain: Research Portfolio

Personal website of **Shakhawat Hossain**, Forest Ecologist (biodiversity, natural resource management, restoration).

**Live site:** https://shakhawatgh.github.io/

---

## The pages

| Page | File | What it shows |
|---|---|---|
| Home | `index.html` | Cover photo, short summary, key numbers, current work, featured projects, research themes |
| About | `about.html` | Bio, portrait, quick facts, leadership & outreach |
| Research | `research.html` | Research vision, theme explorer, manuscript under review, reports & plans, methods |
| Projects | `projects.html` | All projects with filters; each opens its own page (`projects.html?id=…`) |
| Experience | `experience.html` | Map and timeline of roles; each opens its own page (`experience.html?id=…`) |
| Education | `education.html` | Degree, dissertation, coursework, awards, training |
| Contact | `contact.html` | Email (one-click copy), profiles, availability |

## How to update the text (no coding needed)

All text on every page comes from **one file: [`content.yml`](content.yml)**.

1. Open `content.yml` on GitHub and click the **pencil icon** (Edit this file).
2. Change the text and keep the same layout (indentation with spaces, dashes, quotes).
3. Click **Commit changes**. Wait about 1 minute and refresh the site.

The notes in the file (lines starting with `#`) explain every part.

### Common updates

| I want to… | Do this in `content.yml` |
|---|---|
| Add Google Scholar / ResearchGate / ORCID | Paste the link into `url: ""` of that line under `profile → links`. The icon appears automatically. |
| Add a published paper | Under `publications:` replace `[]` with an entry (template written just above it). A Publications block appears on the Research page. |
| Edit the manuscript under review | Change `manuscripts_under_review` → `title`, `authors`, `journal`. Once published, move it to `publications`. |
| Add a project | Copy a whole block under `projects:` (from `- id:` to the next `- id:`), paste it at the top and give it a new, unique `id` (lowercase, no spaces). Set `featured: true` to show it on the home page. |
| Add a job / role | Copy a block under `experience:` the same way. List related project ids under `projects:` to link them. |
| Add news | Under `news:` replace `[]` with `- { date: "Jan 2027", text: "Your news" }`. A News list appears on the home page. |
| Add a downloadable CV | Upload the PDF as `assets/cv.pdf` and set `cv: "assets/cv.pdf"` under `profile`. |
| Change a page's cover photo | Under `pages:`, change `cover:` for that page. |
| Add a map pin | Add a line under `field_sites:` with `lat`/`lon` (from Google Maps) and use its `id` as `site:` in a project or role. |

**Anything left empty is hidden automatically.** No empty boxes appear.

## How to add photos

Every project and role has its own folder, for example `assets/img/projects/rohingya-nbs/`.
Upload `cover.jpg` (top of the page) and `1.jpg`, `2.jpg`, `3.jpg` … (gallery). They appear automatically.
See **[PHOTOS.md](PHOTOS.md)** for the full folder list. You can also add `&photos` to any project or role page address to see the exact file names it expects.

## If something breaks

The page shows a message with the line number where `content.yml` has a mistake. The usual causes are a missing space after a dash `-`, tabs instead of spaces, or a colon `:` inside text without quotes.
To undo, open the file's **History** on GitHub and restore the previous version.

## Icon names

Use any of these where an `icon:` field appears:

`trees, tree-pine, tree-deciduous, leaf, sprout, shrub, flower-2, bird, paw-print, coins, hand-coins, satellite, satellite-dish, globe, earth, thermometer-sun, cloud-sun, sun, wind, waves, droplets, mountain, layers, layers-3, map, map-pin, route, radar, scan, flask-conical, microscope, database, chart-scatter, chart-line, chart-spline, git-branch, grid-3x3, ruler, clipboard-list, clipboard-check, file-search, file-text, notebook-pen, book-open, graduation-cap, school, award, trophy, medal, briefcase, building-2, landmark, users, hand-heart, heart-handshake, handshake, recycle, scale, lightbulb, target, sparkles, languages, code-xml, wrench, cpu, calendar, mail, download, arrow-right, arrow-up-right, external-link, mic, id-card, quote, shovel, camera, image, newspaper, phone, link, globe-2, house, linkedin, orcid, google-scholar, researchgate, github, whatsapp, x_twitter`

---

## Publishing settings (one-time)

The site is served free by **GitHub Pages** from the `main` branch.

1. **Settings → General → Danger Zone → Change visibility → Make public** (GitHub Pages is free only for public repositories).
2. **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main` / `(root)` → **Save**.
3. After 1 to 2 minutes the site is live at **https://shakhawatgh.github.io/**.

## Preview on your computer (optional)

Opening `index.html` directly does not work, because browsers block it from loading `content.yml`. Instead run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Technical notes

- Plain HTML, CSS and JavaScript with no build step and no external services. Everything is in this repository.
- `assets/js/app.js` loads `content.yml` (bundled js-yaml) and calls the page renderer in `pages.js`. `fx.js` holds the animations, map and lightbox; `lib.js` holds shared helpers and photo discovery.
- Page transitions use the View Transitions API where supported. All motion is switched off for visitors who ask for reduced motion.
- Cover photos from Wikimedia Commons (credited in the footer). Map data © Natural Earth (public domain). Icons © Lucide (ISC). Fonts Fraunces & Inter (SIL OFL).
