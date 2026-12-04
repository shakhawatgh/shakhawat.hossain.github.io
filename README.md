# Shakhawat Hossain: Research Portfolio

Personal website of **Shakhawat Hossain**, Forest Ecologist & Geospatial Researcher.

**Live site:** https://shakhawatgh.github.io/

---

## How to update the website (no coding needed)

All text on the site comes from **one file: [`content.yml`](content.yml)**.

1. Open `content.yml` on GitHub.
2. Click the **pencil icon** (Edit this file).
3. Change the text you want and keep the same layout (indentation, dashes, quotes).
4. Click **Commit changes**.
5. Wait about 1 minute and refresh the website (on a phone, pull down to refresh).

The file has notes (lines starting with `#`) explaining every part.

### Common updates

| I want to… | Do this in `content.yml` |
|---|---|
| Add my Google Scholar / ResearchGate / ORCID | Paste the link between the quotes in `url: ""` of that line under `profile → links`. The icon appears automatically. |
| Add a published paper | Under `publications:` replace `[]` with an entry; a ready-to-copy template is written right above it. |
| Change the manuscript title / add co-authors / journal | Edit `manuscripts_under_review` → `title`, `authors`, `journal`. |
| Move a manuscript to "published" | Delete it from `manuscripts_under_review` and add it to `publications`. |
| Add a new job | Copy one block under `experience:` (from `- role:` to its `tags:` line), paste it at the **top** of the list and edit it. |
| Add a news item | Under `news:` replace `[]` with `- { date: "Jan 2027", text: "Your news" }`. A News list appears under the profile. |
| Add field photos | Upload images to `assets/img/gallery/` (Add file → Upload files), then list them under `gallery:`. A "Field notes" photo section appears. |
| Add a downloadable CV | Upload your PDF as `assets/cv.pdf`, then set `cv: "assets/cv.pdf"`. A "Download CV" button appears. |
| Change the photo | Upload a new picture to `assets/img/` with the same name `profile.jpg` (replace), or change `photo:`. A square or portrait photo at least 600 px wide looks sharpest. |
| Add a pin to the map | Add a line under `field_sites:` with `lat`/`lon` (copy coordinates from Google Maps), then put the same `id` as `site:` in the matching experience entry. |

**Anything left empty is hidden automatically.** No empty boxes ever appear.

### If something breaks
The page shows a message telling you the line number where `content.yml` has a mistake.
The usual causes are a missing space after a dash `-`, tabs instead of spaces, or a colon `:` in text that is not wrapped in quotes.
You can always undo: open the file's **History** on GitHub and restore the previous version.

### Icon names
Use any of these where an `icon:` field appears:

`trees, tree-pine, tree-deciduous, leaf, sprout, shrub, flower-2, bird, paw-print, coins, hand-coins, satellite, satellite-dish, globe, earth, thermometer-sun, cloud-sun, sun, wind, waves, droplets, mountain, layers, layers-3, map, map-pin, route, radar, scan, flask-conical, microscope, database, chart-scatter, chart-line, chart-spline, git-branch, grid-3x3, ruler, clipboard-list, clipboard-check, file-search, file-text, notebook-pen, book-open, graduation-cap, school, award, trophy, medal, briefcase, building-2, landmark, users, hand-heart, heart-handshake, handshake, recycle, scale, lightbulb, target, sparkles, languages, code-xml, wrench, cpu, calendar, mail, download, arrow-right, arrow-up-right, external-link, mic, id-card, quote, shovel, camera, image, newspaper, phone, link, globe-2, house, linkedin, orcid, google-scholar, researchgate, github, whatsapp, x_twitter`

---

## Publishing settings (one-time)

The site is served free by **GitHub Pages** from the `main` branch.

1. Repository **Settings → General → Danger Zone → Change visibility → Make public**
   (GitHub Pages is free only for public repositories).
2. **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main` / `(root)` → **Save**.
3. After 1 to 2 minutes the site is live at **https://shakhawatgh.github.io/**.

## Preview on your computer (optional)
Opening `index.html` directly will not work, because browsers block it from loading `content.yml`. Instead run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Technical notes
- Plain HTML, CSS and JavaScript with no build step and no external services. Everything is in this repository.
- `assets/js/main.js` renders the page from `content.yml` (parsed with the bundled js-yaml).
- The contour lines, land-cover mosaic and Bangladesh map are pre-generated SVGs in `assets/img/`
  (map data © Natural Earth, public domain; icons © Lucide, ISC licence; fonts Fraunces & Inter, SIL OFL).
- Link-preview image: `assets/img/og-card.jpg` (1200×630).
