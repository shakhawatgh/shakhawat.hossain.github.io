# Adding your photos

Every project and every role has its own photo folder. Drop pictures in with the right names and the website shows them automatically. No code to edit.

## Names

| File | Shows as |
|---|---|
| `cover.jpg` | The big picture at the top of that page (and on its project card) |
| `1.jpg`, `2.jpg`, `3.jpg` … | The **Field photos** gallery (click to enlarge, swipe on phones) |

Until a folder has a photo, the page shows a green contour illustration instead, and the gallery stays hidden.

## Upload on github.com (no software needed)

1. Open the repository and go into the folder from the table below (for example `assets/img/projects/rohingya-nbs`).
2. Click **Add file → Upload files**, drag your photos in, and make sure they are named `cover.jpg`, `1.jpg`, `2.jpg` …
3. Click **Commit changes**. The site updates within a minute or two.

**Tip:** open any project or role page and add `&photos` to the end of the address (for example `projects.html?id=rohingya-nbs&photos`). The page then lists the exact file names it expects.

Tips: landscape photos work best for `cover.jpg`. Keep each file under about 500 KB (around 1600 px wide). Avoid photos that show people's faces without their consent, and anything that reveals unpublished results.

## Folders

| Page | Title | Folder |
|---|---|---|
| Project | Nature-based slope stabilization & ecological restoration, Cox's Bazar | `assets/img/projects/rohingya-nbs/` |
| Project | Flora diversity & carbon assessment, KEPZ | `assets/img/projects/kepz-carbon/` |
| Project | Integrated management plan, Madhupur Sal Forest | `assets/img/projects/madhupur-ifmp/` |
| Project | Mangrove restoration pre-feasibility, southeastern coast | `assets/img/projects/mangrove-nbs/` |
| Project | Urban tree inventory, Chattogram | `assets/img/projects/urban-trees/` |
| Project | Ecosystem service valuation, Ramgarh–Sitakunda | `assets/img/projects/sitakunda-es/` |
| Project | Livelihood project post-evaluation, Cox's Bazar | `assets/img/projects/codec-livelihood/` |
| Project | Human–elephant conflict survey, Cox's Bazar | `assets/img/projects/hec-survey/` |
| Project | Miyawaki forest, University of Chittagong | `assets/img/projects/miyawaki/` |
| Project | EcoRevive CU: invasive plant removal | `assets/img/projects/ecorevive/` |
| Experience | Research Consultant, CEGIS | `assets/img/experience/cegis/` |
| Experience | Research Intern, BFRI | `assets/img/experience/bfri/` |
| Experience | Research Assistant, IFESCU | `assets/img/experience/ifescu-kepz/` |
| Experience | Research Assistant (B.Sc. dissertation), IFESCU | `assets/img/experience/ifescu-dissertation/` |
| Experience | Nature-based Solutions Facilitator, People & Environ | `assets/img/experience/cpe-mangrove/` |
| Experience | Field Enumerator, TERI | `assets/img/experience/teri/` |
| Experience | Research Assistant, IFESCU | `assets/img/experience/ifescu-urban/` |
| Experience | Field Enumerator, CODEC | `assets/img/experience/codec/` |
| Experience | Field Enumerator, IUCN | `assets/img/experience/iucn/` |

## Your portrait and the cover pictures

- Portrait: replace `assets/img/profile.jpg` (portrait orientation, around 800 × 1000 px).
- Page cover pictures (top of Home, About, Research …) are set under `pages:` in `content.yml`. Put your own photo in `assets/img/covers/` and change the path there. If you replace a Wikimedia photo, also remove its entry under `credits:`.
