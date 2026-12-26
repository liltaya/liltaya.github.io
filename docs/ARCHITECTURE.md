# Architecture

## Decisions

| Decision | Chosen | Why | Cost |
|---|---|---|---|
| Framework | Astro 5, static output | The site is mostly text and figures. Astro renders every page to HTML at build time and ships a script only where a component asks for one, so each route gets its own small bundle without configuration. | A build step, which the first site did not have. Pages must publish from GitHub Actions. |
| UI library | None. Interactive pieces are plain TypeScript in `<script>` tags. | Four small behaviours (stage loader, three benches, the diagram) do not justify a runtime. The largest bench script is 11 kB compressed. | No component state library; each script reads and writes the DOM directly. |
| 3D | three.js, used directly | The first site already drew its six models with three.js. React Three Fiber would add React to every page with a model for no gain here. | Imperative scene code. |
| Types | TypeScript strict, `noUncheckedIndexedAccess` | Recorded data is indexed by time; unchecked indexing would hide gaps. | `src/scene/models.js` stays JavaScript with a declaration file, to keep the model code unchanged. |
| Data | Recorded JSON in `src/data/`, imported at build time | No backend. The numbers on screen are the projects' own output. | Datasets must be re-recorded by hand when a project changes. |
| Maths | KaTeX at build time | Formulas arrive as HTML and MathML. No script. | KaTeX's stylesheet and fonts load on case-study pages. |
| Fonts | Big Shoulders for display, Instrument Sans for text, JetBrains Mono for data | Big Shoulders and the cobalt, ink, bone and orange palette are the first site's identity; Instrument Sans is also FORGE's interface typeface. | Three font files; the display face and the sans are preloaded. |
| Hosting | GitHub Pages, as before | Nothing here needs a server. | None. |

Not used, and why: GSAP or Motion (the only animation is CSS transitions, the 3D loop and one playhead), Zustand (no state is shared between components), Web Workers (nothing on the site computes for longer than a frame; the pump bench solves one bisection per input event), WebGPU (the scenes are a few hundred draw calls of flat-shaded primitives).

## How a page is built

```text
src/content/projects.ts ─┐
src/data/*.json ─────────┼─> .astro pages and components ──> dist/**/*.html  (all content, no script needed)
src/styles/tokens.css ───┘                  │
                                            ├─> small per-component scripts   (benches, diagram, stage loader)
                                            └─> stage chunk with three.js     (fetched only when a 3D view starts)
```

Every fact about a project lives in `src/content/projects.ts`. Pages read from it, so a number is stated in one place.

## The 3D stage

There are two scenes. On the home page, `src/components/Experience.astro` keeps a small timeline: which slide is showing, a timed move between two camera positions, and a timer that advances to the next project unless the reader is hovering the text, using the keyboard inside the stage, dragging, or has pressed Pause. It reduces all of that to two numbers, how far the camera has come down and which project is in front, plus the spot on the page reserved for the model, and `src/scene/showcase.ts` draws all seven models on one ring from those, shifting the picture so the model in front lands exactly on that spot. The scene keeps no timeline of its own and never reads the scroll. It also hangs up to three screenshots beside the model in front, loaded the first time that project is shown. On other pages, `src/components/ModelStage.astro` puts a still image on the page and `src/scene/stage.ts` draws one model on a turntable. Both scenes take their resolution from `src/scene/quality.ts` and follow the rules below.

| Concern | What the code does |
|---|---|
| First paint | The still image is ordinary HTML. No 3D code is requested until the stage is near the viewport and the browser is idle. |
| Phones and constrained devices | Below 46 rem of width, with Save-Data, or with less than 4 GB of device memory, the 3D view loads only when "Load 3D model" is pressed. |
| No WebGL | The stage stays on the still image. The same happens with `?3d=off`, which the tests use. |
| Demand rendering | The loop runs only while the stage is on screen and the tab is visible. With reduced motion it draws single frames in response to input. |
| Adaptive resolution | The carousel starts at a pixel ratio of 0.75 while it fades in and climbs to the device's, up to 2, only if frames are fast. After slow frames it steps down to as low as 0.6 and stays there. |
| Start-up | The carousel builds one model per task, then compiles shaders with `compileAsync` before the first frame, so no single task holds the page for long. |
| Geometry | The models are built from boxes and cylinders in code. Repeated parts (run-matrix tiles, turntable ticks) are instanced. Materials are cached by colour. No model or texture files are downloaded. |
| Lighting | One hemisphere light, two directional lights and one point light at the die. No shadow maps. |
| Context loss | `webglcontextlost` is handled: the loop stops and the still image returns. `webglcontextrestored` resumes. |
| Disposal | On `pagehide` every geometry, material and texture is disposed and the renderer released. |
| Input | Drag to turn. With the canvas focused, arrow keys turn and tilt and Home resets. Touch drags turn horizontally and leave vertical scrolling alone. |
| Motion control | A "Pause motion" button on every moving scene. |
| No layout jump | The one-screen layout of the home page is plain CSS under `prefers-reduced-motion: no-preference`, applied before any script runs. |

Not implemented because nothing needs them: level-of-detail switching, texture or geometry compression (there are no downloaded assets), off-screen canvases.

## The lab benches

| Bench | Kind | Where the numbers come from | What runs in the browser |
|---|---|---|---|
| 01 Fault propagation | Recorded data | `scripts/data/record_forge.py` runs the scenario file from liltaya/forge with the repository's own `forge.experiment.compare` and stores ten signals, all departures and the alarms | Lookups by time |
| 02 Run history | Recorded data | `scripts/data/export_buildscope.py` renames and rounds the JSON of BuildScope's two dashboard endpoints, served from its built-in demo history | Selecting a run; laying out stage bars from recorded durations and the dependency graph |
| 03 Operating point | Simplified interactive model | `src/lib/pump.ts` copies the equations and parameters of FORGE's pump model, steady state only | One bisection per input event |
| 04 Live engine | Live computational system | The FORGE engine compiled to WebAssembly, in `public/forge/` | The whole simulation, in a Web Worker |
| Every 3D model, AERO's included | Illustrative visualization | Drawn by hand in code | Animation only |

`tests/unit/pump.test.ts` holds the simplified model to the engine's documented behaviour: the closed-form steady flow, about 2 L/s at the design point, every catalogue head point within 0.83 m, the affinity laws, and steam-table vapour pressures within 1 %.

## Accessibility

- All content is HTML. Nothing is available only inside a canvas: each 3D view has a still image and a text description, and each bench has its values as text and a table.
- One `h1` per page, landmarks, a skip link, visible focus on every control.
- Controls are native: buttons, range inputs, selects, `details`. The run matrix is a toolbar with a roving tab stop and arrow-key movement.
- Primary controls are at least 44 px tall; no control is smaller than 24 px in either direction.
- State is never shown by colour alone: machines carry "CHANGED", "WARNING" or "ALARM" in text, and failed stages are named in each run's accessible label.
- Motion: nothing moves under `prefers-reduced-motion` unless the visitor presses Play.
- axe runs on all twelve pages at WCAG 2.2 AA in `tests/e2e/a11y.spec.ts`.
- With reduced motion the home page is not a stage and nothing plays: every project is an ordinary section with a still image.
- The stage moves by itself for longer than five seconds, so it has a Pause button that stops the timer and every moving model, and the timer also waits while the keyboard focus is inside the stage.

## Search and sharing

Each page has its own title, description, canonical URL, Open Graph image (drawn from that project's real screenshot by `scripts/og.mjs`) and JSON-LD (`Person` on general pages, `SoftwareSourceCode` on case studies). `@astrojs/sitemap` writes the sitemap, and `public/robots.txt` points to it. Addresses of the first site (`#/work/forge`) are redirected by a small inline script on the home page.
