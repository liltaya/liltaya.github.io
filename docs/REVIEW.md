# Design direction and review

## Direction

Version 4 answers two rounds of feedback on version 3: the inner pages did not look like the home page, and seeing the projects depended on scrolling. The owner asked for the first site's colours and type back, for movement in the manner of a studio site whose hero is a camera flying through floating screens of work, and for nothing to be revealed by scrolling.

| Element | Rule |
|---|---|
| Structure | The home page is one screen that plays by itself. A camera flies in over a ring of the seven project models and then visits one project at a time on a timer. Tabs, Previous and Next, the arrow keys and the models themselves choose a project. The rest of the page is ordinary and is simply there when scrolled to. |
| Colour | The first site's palette: cobalt `#1E33B8`, ink `#0C1230`, bone `#F3EEE3`, orange `#FF5B14`. Flat colour, no gradients. The stage alternates ink and cobalt; pages are bone; the contact band is orange. |
| Type | Big Shoulders, heavy and uppercase, for names and titles; Instrument Sans for text; JetBrains Mono only for data. Each name is also drawn oversized and outlined behind its model. |
| Shape | Pills for navigation, tabs and buttons; small radii on cards; every model on the first site's dial-like turntable. |
| Motion | The opening flight, the timed turn from project to project, screenshots swinging in beside the model, lines of text arriving in turn, titles rising in when a page opens, tiles leaning toward the pointer, animated page changes. None of it is driven by scrolling. |
| Honesty | Unchanged: every interactive piece carries one of four labels, and the models are labelled illustrative. The floating panels are screenshots of the real software, the same files the case studies show. |
| Fallbacks | With reduced motion, or without JavaScript, the stage is an ordinary column: the introduction, then one section per project with a still image, and nothing plays. Phones get still images and load the 3D on request. |

## What changed after the review of version 3

| Finding | Outcome |
|---|---|
| Work, Lab, Notes and Recruiter did not share the home page's look | Every page opens on the same band and uses the same cards, pills, buttons and footer |
| Text and the three facts ran over the model at window widths of 1000 to 1200 px | The page reserves a spot for the model and the scene draws it there; checked at 1024, 1190 and 1440 px and on a phone |
| The carousel stayed blurry after a few slow frames | Resolution is chosen by `quality.ts`, which ignores isolated stalls and climbs back; covered by unit tests |
| Half-finished states were visible when scrolling stopped between two projects | Moves are timed and always complete |
| The floating navigation sat on top of body text | The name and links are solid ink pills |
| A stage that moves by itself needs a way to stop it | One Pause button stops the timer and all model motion; the timer also waits for hover, keyboard focus and dragging |
| Still open | On the home stage, text of projects that are not showing is hidden from assistive technology until they are shown; the tabs name every project and link to it |
| Still open | Nothing has been seen on a real GPU or a real phone |

The review of version 3 is in the history of this file.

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
