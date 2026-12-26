# Changelog

## 4.0.0, unreleased (branch `portfolio-4`)

A rework of version 3 after two rounds of feedback: the pages did not look like one site, moving through the home page depended on scrolling, and there were layout bugs at common window sizes. Not deployed.

### Changed

- **The home page plays by itself.** It is one screen. The camera starts far above a ring of all seven models, flies in, and then visits one project after another on a timer. Tabs, Previous and Next, the arrow keys and the models themselves choose a project directly. One Pause button stops the timer and every moving model. Nothing on the page is revealed by scrolling.
- **The first site's look is back, on every page:** cobalt, ink, bone and one orange, Big Shoulders for display type, the ink pill navigation, the orange contact band, and each name drawn oversized behind its model.
- Work, Lab, Notes, Recruiter, the 404 page and every case study now open on the same kind of band and share the same cards, pills and buttons.
- Moving between pages is animated where the browser supports cross-document view transitions.

### Added

- Screenshots of each project's real software hang beside its model on the home stage, up to three per project.
- Two new models: a lab bench with an oscilloscope for the Engineering Lab, and a stack of notes with a pencil for Engineering Notes. The 404 page shows the stair robot.
- Shapes adrift around the ring, so the flight between projects has something to pass.
- On the Work page: filters (newest, built alone, SFU teams) and tiles that lean toward the pointer.
- On case studies and the lab: a contents bar that follows the reader and marks the current section, and a reading-progress line at the top of the window.
- Picking a model in the overview with the pointer, and dragging the model in front to turn it.

### Fixed

- Text and the three facts no longer overlap the model at window widths around 1000 to 1200 px. The page reserves a spot for the model and the scene draws it exactly there, at every size.
- The carousel could lock itself at its lowest resolution after a few slow frames and stay blurry. Resolution is now managed by `src/scene/quality.ts`: it ignores isolated stalls and climbs back when frames are fast.
- The navigation no longer sits unreadably on top of body text: the name and the links are solid pills.
- Half-finished states between two projects are gone, because moves are timed and always complete.

### Removed

- The pinned, scroll-driven showcase, the per-project gradients, the glass lenses and Instrument Serif.

### Known limitations

- On a machine without a GPU the desktop home page scored 88 on Lighthouse performance, below the 95 target. See `docs/PERFORMANCE.md`.
- Nothing has been measured on a real GPU or a real phone.

## 3.0.0, unreleased (branch `portfolio-3`)

A redesign of version 2, which was live for a few minutes and read as cold. Not deployed.

### Added

- A pinned home screen that shows every project without leaving it. Scrolling turns a 3D carousel of the project models from one to the next; a rail of names reaches any project in one step, and the arrow keys move along it.
- A camera that starts above the whole carousel under the headline and comes down to the first project as the page scrolls.
- A background that moves between each project's own pair of tones.
- AERO, a seventh project: a case study of its first milestone with the solver's own figures, and a wind-tunnel model for the carousel.
- A light theme, used on the recruiter view, the notes and the lower half of the home page.

### Changed

- Palette, type and shape: navy to cobalt with a coral accent, Instrument Serif headlines, pill navigation and buttons, a glass lens behind every model.
- The project models are back in their original colours.
- Case studies open on a band in the project's own tones.

### Kept

- All content, the lab benches, the recruiter view, every test, and the fallbacks: still images without WebGL or on phones, ordinary sections with reduced motion.

### Known limitations

- On a machine without a GPU the desktop home page scores 79 to 92 on Lighthouse performance, below the 95 target, because of the carousel's start-up. See `docs/PERFORMANCE.md`.
- AERO's numbers are quoted from its repository and were not re-run for this site.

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
