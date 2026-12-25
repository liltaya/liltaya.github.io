# Audit of the previous site and the repositories

Done on 25 December 2026, before any code was written. Every public repository of `liltaya` was cloned and read. Where a claim could be checked by running something, it was run.

## Repositories

| Repository | What it is | Checked how |
|---|---|---|
| `forge` | C++20 engine, Python service, TypeScript interface, WebAssembly demo | built from source with `pip install -e .`; `pytest`: 135 passed, 1 skipped (needs a WebAssembly build); experiment 001 run again: 719 and 434 parts, 27.2 and 33.2 Wh per part, as documented |
| `buildscope-ai` | local CI runner with history analysis | installed; `pytest`: 706 passed, 15 skipped in 71 s; demo seeded and served; 25 merged pull requests counted through the GitHub API; v0.1.0 dated 7 November 2026 in the changelog |
| `Construction-dashboard` | Qt6 desktop app | read only: Qt6 was not available to build it. 4,631 lines of C++ and headers counted. The source has 26 `TEST` macros; the site and README say 25 of 25 passed on 13 November. The site keeps the documented figure with its date. |
| `Flask-service` | Flask API with a log analyzer | read only. The source has 39 `def test_` functions; the README's captured run says 38 passed at 93 % coverage. The site keeps the documented figure. |
| `virus-exe` | C++ card game, team of four | README lists who wrote each class |
| `liltaya`, `liltaya.github.io` | profile README and the previous site | read |

## What was not found

- **AERO did not exist at the time of the audit.** `liltaya/aero` was published later the same day with a 2D lattice Boltzmann solver and six validation cases, and no interface. The site presents it as a first milestone, with the repository's own figures and numbers; they were not re-run for this site.
- **No high-performance computing work.** Nothing in the repositories supports that description, so the positioning does not use it. AERO reports one throughput measurement and calls it a first measurement only.
- **Contribution statements.** The contribution sections repeat only what a repository, the previous site or the résumé already states.
- **No LinkedIn or email verification was possible** beyond the fact that both appear on the previous site, the profile README and the résumé.

## The previous site

Strongest elements, all kept:

- Six animated models drawn in code, one per project. Their geometry and motion are unchanged in `src/scene/models.js`; only the palette is new.
- Copy that states verified numbers with dates and says what was not measured.
- Real screenshots of every project running.
- A complete fallback without JavaScript or WebGL, and respect for reduced motion.

Weaknesses:

| Area | Finding |
|---|---|
| Performance | One 589 kB script with three.js on every first load. Lighthouse mobile performance 69, total blocking time 1,852 ms, 2.2 MB transferred. |
| Addresses | Hash routes (`#/work/forge`). No project had a URL of its own, a page title, a description or a preview image. |
| Structure | All content in one 31 kB HTML file. Search engines and link previews saw one page. |
| Interaction | The models could be turned but nothing could be explored: no data, no demonstration. |
| Recruiters | Education, skills and experience were spread over three views. |
| Type and layout | The 3D model overlapped the display heading on the home page; four background colours competed. |

Baseline measurements are in `docs/performance/baseline-lighthouse.json`, and screenshots in `docs/screenshots/before-*.webp`.
