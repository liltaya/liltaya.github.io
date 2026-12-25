# Design direction and review

## Direction

The site is laid out like an engineering drawing set, not a brochure: a near-black sheet, hairline rules, a twelve-column grid, small monospaced annotations, and one accent colour.

| Element | Rule |
|---|---|
| Colour | Obsidian `#08090B` page, graphite `#111318` panels, `#191C22` raised surfaces, `#F2F4F8` text, `#9299A6` secondary text. Cyan `#54D6FF` marks what can be acted on and what is live. Amber `#F2A93B` is reserved for heat, faults and failures, and is used nowhere else. |
| Type | Instrument Sans for headings and text, narrowed on its width axis for display sizes. JetBrains Mono for numbers, units, tags, code and labels. One scale in `src/styles/tokens.css`. |
| Shape | Square corners, 1 px rules, no shadows, no gradients except the mask that keeps the hero's grid away from its text. |
| Motion | The 3D models, a playhead, and 0.15 to 0.6 s transitions. Nothing moves on scroll. |
| Honesty | Every interactive piece carries one of four labels: live computational system, simplified interactive model, recorded data, illustrative visualization. |

Left out on purpose: custom cursors, scroll hijacking, loading screens, particle fields, glass panels, cards with rounded corners, and anything decorative that does not carry information.

## Review from five positions

Carried out on the built site with screenshots at 390, 820 and 1440 px, the Playwright suites, axe and Lighthouse. Each row is a concrete defect that was found, and what happened to it.

### Creative director

| Finding | Outcome |
|---|---|
| First render of the hero scene was small and dark, and the run matrix was hidden behind the press | Camera moved closer, lights raised, the matrix moved to the back left |
| A label sat on top of the conveyor it named | Anchor moved to the end of the belt |
| On phones the hero's grid lines ran behind the headline | The mask is a vertical fade below 54 rem |
| Benchmark callout text overlapped its data points | Moved to the left of the point |
| The footer headline broke "co-op" across two lines | Non-breaking hyphen |
| Still open | The six models keep their original proportions and level of detail. They read as models, not as engineering drawings, next to the stricter page around them. |
| Still open | There are no photographs. The only image of physical work is the stair robot's video frame. |

### Senior software engineer

| Finding | Outcome |
|---|---|
| Home page scored 70 on desktop with 2 s of blocking time under software rendering | Asynchronous shader compilation and adaptive resolution below 1.0; now 98 |
| Two versions of `playwright-core` were installed and their types clashed | One version pinned with `overrides` |
| KaTeX's stylesheet loaded on every case study | Imported only by the FORGE page and by notes |
| The test for "no 3D code before content" matched the loader script by name | The pattern now matches the stage chunk only |
| Still open | `src/scene/models.js` is untyped and not linted. It was kept as written to preserve the models. |
| Still open | The datasets are recorded by hand. Nothing fails if a project changes and its dataset here does not. |
| Still open | Chromium only. Firefox and Safari have not been tested. |

### Technical recruiter

| Finding | Outcome |
|---|---|
| Education, skills and experience took three clicks on the previous site | `/recruiter/` holds all of them, linked from the navigation and the hero |
| The recruiter view printed on two pages, with the skip link and footer included | Print styles reworked; one Letter page, checked by `scripts/print-check.mjs` |
| The contact cell printed a stray separator | Fixed |
| Still open | The résumé PDF is older than the site and does not list FORGE. |

### Engineering researcher

| Finding | Outcome |
|---|---|
| A first draft said the logistic regression was "chosen because its inputs can be read and argued with". No document says so. | Removed |
| A first draft said the 15 skipped tests "need the C++ worker". The README says such tests skip; it does not say all 15 are of that kind. | Reworded to what the README states |
| The brief suggested computational fluid dynamics and high-performance computing as positioning | Neither appears: no repository supports them |
| The fault bench could be read as a prediction for a real motor | The bench repeats the experiment's own caveat: the delay depends on two assumed numbers and could be half or twice as long |
| The run history could be read as a real team's builds | The bench says it is the tool's built-in demo history, with commands that were recorded and never executed |
| Still open | The Construction Dashboard and the Flask service were not built or run for this version; their figures are the documented ones, with dates |

### Accessibility specialist

| Finding | Outcome |
|---|---|
| axe: the home link's accessible name did not contain its visible text | Name now comes from the link's own text |
| axe: two regions on a page were both called "Measured results" | Renamed |
| axe: bench headings skipped a level on the lab page | Benches are second-level headings there and third-level inside case studies |
| Run-matrix buttons were 21 px wide | 27 px, above the 24 px minimum |
| The schematic's text was about 4 px tall on a phone | Below 40 rem the schematic is replaced by a list with the same states |
| On a phone the selected run was scrolled out of view | The matrix starts scrolled to the selected run; stage names stay pinned |
| Moving 3D content had no pause control | "Pause motion" on every stage |
| Still open | No test with a real screen reader. axe finds no violations, which is not the same thing. |
| Still open | The pump chart conveys its curves visually; the readouts give the operating point as text, but not the shape of the curves. |

No score is given. The open items above are the honest state.
