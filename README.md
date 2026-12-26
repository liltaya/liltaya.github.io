# liltaya.github.io

Source for my portfolio: **[liltaya.github.io](https://liltaya.github.io)**

A static site built with Astro. Every page is plain HTML first. The home page is one screen that plays by itself: a camera visits a 3D carousel of the project models, drawn in code with three.js, one project after another, and tabs, arrow keys or the models themselves choose a project directly. The 3D loads afterwards on desktops and on request on phones. The Engineering Lab replays data that the projects themselves produced, and every demonstration says whether it is live, simplified, recorded or illustrative.

| Page | What it is |
|---|---|
| `/` | The self-playing stage of all seven projects, the lab preview, approach and path |
| `/work/` and `/work/<project>/` | Seven case studies; FORGE and BuildScope in full, AERO as work in progress |
| `/lab/` | Three interactive benches and the link to the live FORGE engine |
| `/recruiter/` | Education, skills, projects, experience and contact on one printable page |
| `/notes/` | Engineering Notes and the working documents kept beside each project |
| `/forge/` | The FORGE browser demo, copied from `npm run build:demo` in liltaya/forge |

## Working on it

Requires Node 22.

```bash
npm install
npm run dev        # http://localhost:4321, drafts of notes included
npm run build      # writes dist/
npm run preview    # serves dist/ on http://127.0.0.1:4321
```

## Checks

```bash
npm run check      # TypeScript, strict, including the .astro files
npm run lint       # ESLint
npm test           # unit tests of the pump model and the chart helpers
npm run links      # every internal link, image and #anchor in dist/
npm run e2e        # Playwright: navigation, layout at five widths, axe, 3D fallbacks, the lab
npm run verify     # all of the above, in order
npm run measure    # Lighthouse against the preview server, results in docs/performance/
```

`npm run e2e` needs Chromium once: `npx playwright install chromium`.

## Layout

```text
src/content/projects.ts     every project fact, in one typed file
src/content/notes/          Engineering Notes in Markdown; drafts are never built
src/data/                   recorded datasets: FORGE experiment 001, BuildScope demo history
src/lib/                    pump model, chart helpers, site facts
src/scene/models.js         the project models, drawn in code
src/scene/showcase.ts       the home page carousel: every model on one ring, with its screenshots
src/scene/quality.ts        picks the drawing resolution from measured frame times
src/scene/stage.ts          the single-model stage on case studies
src/components/             benches, architecture diagram, model stage, figures, equations
src/pages/                  routes
src/styles/tokens.css       colours, type scale, spacing
scripts/data/               how the recorded datasets were produced
scripts/                    posters, social images, link check, Lighthouse, print check
tests/                      unit and browser tests
public/forge/               the FORGE browser demo
docs/                       audit, architecture, review, performance, deployment
```

## Updating content

- **A project fact:** edit `src/content/projects.ts`. Do not add a number that has not been measured.
- **A recorded dataset:** follow the comments at the top of `scripts/data/record_forge.py` and `scripts/data/export_buildscope.py`, then update the date in the bench's provenance text.
- **A model's still image:** `npm run build && npm run preview`, then `npm run posters`.
- **Social preview images:** `npm run og`.
- **A note:** copy `src/content/notes/note-template.md`, write it, and set `draft: false`.

Deployment is described in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

Fonts: Big Shoulders (in `src/assets/fonts`, carried over from the first version of this site), Instrument Sans and JetBrains Mono (from Fontsource), all under the SIL Open Font License 1.1.

Taisiia (Taya) Mamenko, Engineering Science, Simon Fraser University
