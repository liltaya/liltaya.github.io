# Changelog

## 2.0.0, unreleased (branch `portfolio-2`)

A rebuild of the site on Astro. Not deployed.

### Added

- A page for each project at `/work/<project>/`, with its own title, description, preview image and structured data.
- Full case studies for FORGE and BuildScope: problem, constraints, an architecture diagram whose parts can be opened, approach with typeset equations, a demonstration, challenges, validation, measured results, contribution, limitations and sources.
- The Engineering Lab at `/lab/`:
  - bench 01 replays FORGE's experiment 001 from the engine's own output, recorded for this site;
  - bench 02 opens BuildScope's demo run history, exported from the running tool;
  - bench 03 solves FORGE's pump and loop equations for the steady state in the browser;
  - bench 04 links to the live WebAssembly engine.
- A label on every demonstration: live computational system, simplified interactive model, recorded data or illustrative visualization.
- A recruiter view at `/recruiter/` that prints on one page.
- Engineering Notes at `/notes/`, with a draft workflow and Markdown, code and maths support. No note is published yet.
- A hero scene composed from the FORGE and BuildScope models, with labels.
- Type checking, linting, 12 unit tests, 133 browser checks across a desktop and a phone profile, a link checker, a print check and a Lighthouse script.
- CI and deploy workflows for GitHub Actions.
- Documentation: audit, architecture, performance, design review and deployment.

### Changed

- The palette, type and layout. See `docs/REVIEW.md`.
- The six project models keep their geometry and motion and take the new palette.
- 3D code no longer loads with the page. Desktops fetch it when a model is about to be seen; phones fetch it on request.
- Home page, Lighthouse mobile performance: 69 before, 100 now, under the conditions in `docs/PERFORMANCE.md`.
- Screenshots are served in several widths.

### Kept

- All copy that stated verified numbers, the real screenshots, the stair robot's video, the résumé and the FORGE browser demo at `/forge/`.
- Old addresses such as `/#/work/forge` and `/#buildscope`, which now redirect.

### Removed

- The single-page hash router and its 3D page-turn transitions.
- The "Path" and "About" pages as separate views. Their content is on the home page and the recruiter view.

### Known limitations

- Performance was measured on a machine without a GPU and against a local server, not on real devices or the deployed site.
- Tested in Chromium only.
- The Construction Dashboard and Flask service figures are the documented ones; those projects were not rebuilt for this version.
- The recorded datasets are refreshed by hand.
