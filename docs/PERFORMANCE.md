# Performance

## Conditions

All numbers below were measured on 25 December 2026 with `npm run measure`:

- Lighthouse 13.9.1, Chrome for Testing 159, headless.
- A cloud Linux machine with two CPU cores and **no GPU**. WebGL ran on SwiftShader, a software renderer, which is far slower than any graphics card.
- The built site served by `astro preview` on the same machine, so there is no real network; Lighthouse applies its own simulated throttling (mobile: slow 4G and 4x CPU slowdown; desktop: no CPU slowdown).

These are laboratory results under those conditions. They are not field data, and nothing has been measured on a real phone, a real GPU or the deployed site.

## Results

Version 4, the self-playing stage. One run of the final build.

| Page | Form | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS | Transferred |
|---|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 100 | 100 | 100 | 100 | 1.21 s | 0 ms | 0.003 | 309 kB |
| `/` | desktop | 88 | 100 | 100 | 100 | 0.34 s | 287 ms | 0 | 475 kB |
| `/work/` | mobile | 100 | 100 | 100 | 100 | 1.28 s | 0 ms | 0 | 264 kB |
| `/work/` | desktop | 100 | 100 | 100 | 100 | 0.24 s | 0 ms | 0 | 280 kB |
| `/work/forge/` | mobile | 96 | 100 | 100 | 100 | 2.71 s | 0 ms | 0 | 297 kB |
| `/work/forge/` | desktop | 100 | 100 | 100 | 100 | 0.29 s | 1 ms | 0 | 466 kB |
| `/lab/` | mobile | 100 | 100 | 100 | 100 | 1.51 s | 14 ms | 0 | 201 kB |
| `/lab/` | desktop | 100 | 100 | 100 | 100 | 0.37 s | 0 ms | 0 | 346 kB |
| `/recruiter/` | mobile | 100 | 100 | 100 | 100 | 0.90 s | 0 ms | 0 | 147 kB |
| `/recruiter/` | desktop | 100 | 100 | 100 | 100 | 0.25 s | 0 ms | 0 | 147 kB |

The raw output is in `docs/performance/lighthouse.json`. Interaction to Next Paint is a field metric and was not measured.

**The desktop home page is below the 95 target in this environment.** It scored 88, with 287 ms of blocking time. All of it is the carousel starting up on a software renderer: seven models, their shaders and the first frames. The phone result is 100 because a phone shows still images until 3D is asked for. A machine with a graphics card should do much better, but that has not been measured.

On the same software renderer the carousel drew at 0.6 to 0.75 of a CSS pixel, which is why the captures in `docs/screenshots` look soft. `src/scene/quality.ts` raises that to the display's own density, up to 2, when frames take under 18.5 ms.

## Against the first site

| Home page | First site | Version 3 |
|---|---|---|
| Mobile performance | 69 | 100 |
| Mobile total blocking time | 1,852 ms | 27 ms |
| Mobile transfer | 2,257 kB | 309 kB |
| Desktop performance | 93 | 79 to 92 |
| Script needed before content is usable | 589 kB | none |

## The 3D views

| Measure | Result | How |
|---|---|---|
| 3D chunk | 571 kB, about 145 kB compressed, plus 2 kB for the carousel | `ls dist/_astro`, gzip |
| When it is fetched | Desktop: when the browser is idle after load. Phone: on request. | `tests/e2e/stage.spec.ts` |
| Home overview, seven models, software rendering | 36 ms per frame at pixel ratio 0.6 | `node scripts/frames.mjs`, 1350 x 940 |
| One project in front, software rendering | 31 ms per frame at pixel ratio 0.6 | the same |
| Case-study model, software rendering | 17 ms per frame at pixel ratio 0.8 | the same |

## What keeps it fast

- Every page is static HTML with its styles inline or in one small file. No script is needed to read anything.
- Scripts are split by component: a page without a bench does not download bench code.
- Screenshots are served as WebP in up to four widths with `srcset`; everything below the fold is lazy.
- Still images under the 3D views come in two widths and the first one on each page has high fetch priority.
- Both fonts are preloaded variable files; text is shown in the fallback font until they arrive.
- The stair robot's video loads nothing until it is played.
- The FORGE demo (about 2 MB) is a separate application at `/forge/` and is never loaded by another page.
