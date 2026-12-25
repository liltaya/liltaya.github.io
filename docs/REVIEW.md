# Design direction and review

## Direction

Version 3 replaces the drafting-sheet look of version 2, which read as correct and cold. The reference was a biotech site with one cinematic, scroll-driven story: deep colour, a serif headline, glass lenses, pill navigation. This site borrows that structure and builds it from its own material.

| Element | Rule |
|---|---|
| Structure | The home page opens on one pinned screen. Scrolling turns a carousel of the seven project models, one project per screen, and a rail of names at the bottom reaches any of them in one step. Nothing has to be opened to see the next project. |
| Colour | Deep navy `#080D2B` to cobalt, bone `#F6F3EC` text, coral `#FF6A3D` for the one primary action. Each project has its own pair of tones, and the background moves between them with the scroll. Light sections use bone paper and navy ink. |
| Type | Instrument Serif for headlines and project names, Instrument Sans for text, JetBrains Mono only for data inside the benches. |
| Shape | Pills for navigation and buttons, large radii on panels, and a glass lens behind every model. |
| Motion | The carousel, the camera's descent from an overview to eye level, cross-fading text, and a slight response to the pointer. Scrolling is the browser's own; nothing is hijacked or snapped. |
| Honesty | Unchanged: every interactive piece carries one of four labels, and the models are labelled illustrative. |
| Fallbacks | With reduced motion, or without JavaScript, the same screens are ordinary sections one after another, each with a still image. Phones get still images and load the 3D on request. |

## What changed after the first review of version 3

| Finding | Outcome |
|---|---|
| The page jumped when the script turned the stacked layout into the pinned one (layout shift 0.68 on mobile) | The pinned layout is applied by CSS from the first paint; shift is now 0 |
| In the overview the models were lost in fog and sat behind the headline | Fog distances follow the camera; the ring sits in the lower half of the screen |
| Neighbouring models showed at the edges of a settled project screen and ran under its text | The carousel is wider, and a model shrinks away as it leaves the front |
| Long project names ran over the model | Names longer than eleven characters are set smaller on two lines |
| White text sat on the pale end of the gradient | The gradient stays dark once a project is on screen |
| Desktop blocking time near one second under software rendering | Models are built one per task, resolution starts low and climbs only when frames are fast; now 220 to 500 ms in that environment |
| Still open | On the home page, text of projects that are not in front is hidden from assistive technology until they are reached; the rail names every project and links to it |
| Still open | The carousel has not been seen on a real GPU or a real phone |

The review of version 2 follows. Its findings about content, accuracy and accessibility still apply; its colour and type rules do not.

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
