# Performance

## Conditions

All numbers below were measured on 25 December 2026 with `npm run measure`:

- Lighthouse 13.9.1, Chrome for Testing 159, headless.
- A cloud Linux machine with two CPU cores and **no GPU**. WebGL ran on SwiftShader, a software renderer, which is far slower than any graphics card.
- The built site served by `astro preview` on the same machine, so there is no real network; Lighthouse applies its own simulated throttling (mobile: slow 4G and 4x CPU slowdown; desktop: no CPU slowdown).

These are laboratory results under those conditions. They are not field data, and nothing has been measured on a real phone, a real GPU or the deployed site.

## Results

| Page | Form | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS | Transferred |
|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 100 | 100 | 100 | 100 | 1.88 s | 0 ms | 0 | 261 kB |
| `/` | desktop | 98 | 100 | 100 | 100 | 0.42 s | 126 ms | 0 | 403 kB |
| `/work/forge/` | mobile | 100 | 100 | 100 | 100 | 1.05 s | 0 ms | 0 | 259 kB |
| `/work/forge/` | desktop | 100 | 100 | 100 | 100 | 0.41 s | 3 ms | 0 | 425 kB |
| `/work/buildscope/` | mobile | 100 | 100 | 100 | 100 | 1.51 s | 23 ms | 0 | 194 kB |
| `/work/buildscope/` | desktop | 100 | 100 | 100 | 100 | 0.39 s | 0 ms | 0 | 365 kB |
| `/lab/` | mobile | 100 | 100 | 100 | 100 | 1.06 s | 0 ms | 0 | 145 kB |
| `/lab/` | desktop | 100 | 100 | 100 | 100 | 0.28 s | 0 ms | 0 | 145 kB |
| `/recruiter/` | mobile | 100 | 100 | 100 | 100 | 0.90 s | 0 ms | 0 | 108 kB |
| `/recruiter/` | desktop | 100 | 100 | 100 | 100 | 0.24 s | 0 ms | 0 | 108 kB |

The raw output is in `docs/performance/lighthouse.json`. Interaction to Next Paint is a field metric and was not measured.

Desktop pages transfer more than mobile ones because the desktop loads the 3D chunk by itself and the phone does not.

## Against the previous site

Measured the same way on the same machine, from a local copy of `main` (`docs/performance/baseline-lighthouse.json`):

| Home page | Before | After |
|---|---|---|
| Mobile performance | 69 | 100 |
| Mobile total blocking time | 1,852 ms | 0 ms |
| Mobile transfer | 2,257 kB | 261 kB |
| Desktop performance | 93 | 98 |
| Script needed before content is usable | 589 kB | none |

## The 3D view

| Measure | Result | How |
|---|---|---|
| 3D chunk | 569 kB, 144 kB compressed | `ls dist/_astro/stage.*.js`, gzip |
| When it is fetched | Desktop: when the stage is near the viewport and the browser is idle. Phone: on request. | `tests/e2e/stage.spec.ts` |
| Home scene, software rendering | 23 ms per frame after the pixel ratio adapted from 1.0 to 0.6 | `node scripts/frames.mjs`, 1350 x 940 |
| FORGE model, software rendering | 17 ms per frame at pixel ratio 0.8 | the same |
| Home scene before adaptive resolution could go below 1.0 | 47 ms per frame | the same, earlier build |

The first Lighthouse run of the finished home page scored 70 on desktop with 2,066 ms of blocking time, all of it shader compilation and software-rendered frames. Compiling shaders with `compileAsync` and letting the pixel ratio fall below 1 on slow machines brought it to the figures above. On hardware with a GPU those costs should be much smaller, but that has not been measured.

## What keeps it fast

- Every page is static HTML with its styles inline or in one small file. No script is needed to read anything.
- Scripts are split by component: a page without a bench does not download bench code.
- Screenshots are served as WebP in up to four widths with `srcset`; everything below the fold is lazy.
- Still images under the 3D views come in two widths and the first one on each page has high fetch priority.
- Both fonts are preloaded variable files; text is shown in the fallback font until they arrive.
- The stair robot's video loads nothing until it is played.
- The FORGE demo (about 2 MB) is a separate application at `/forge/` and is never loaded by another page.
