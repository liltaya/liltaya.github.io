# Deployment

The site is static. `npm run build` writes everything to `dist/`, and that folder is what GitHub Pages serves.

## One-time change

The previous site was served straight from the root of `main`. This version has a build step, so Pages must be told to publish what the workflow builds.

1. On GitHub: **Settings > Pages > Build and deployment > Source: GitHub Actions**.
2. Only then merge the pull request into `main`.

The order matters. If the branch is merged while Pages still serves the root of `main`, the live site shows the repository's README, because the root no longer holds an `index.html`. Switching the source first changes nothing that visitors see: the old deployment stays up until the first workflow run replaces it.

## Every later change

Push to `main`. `.github/workflows/deploy.yml` then:

1. installs with `npm ci`,
2. runs the type check and the unit tests,
3. builds, and checks every internal link,
4. uploads `dist/` and deploys it.

Pull requests and other branches run `.github/workflows/ci.yml`, which also runs ESLint and the Playwright suites.

## Rolling back

Settings > Pages > Source back to "Deploy from a branch", branch `main`, folder `/`, after reverting the merge commit. Or re-run the deploy workflow on an earlier commit from the Actions tab.

## Checking a deployment

```bash
npm run build && npm run preview     # the exact files that will be served
npm run links
npm run e2e
```

After the first deployment, check these by hand:

- `https://liltaya.github.io/#/work/forge` lands on `/work/forge/`.
- `/forge/` starts the live engine.
- A link to `/work/buildscope/` pasted into a chat shows its own preview image.
- `/recruiter/` prints on one page.

## The FORGE demo

`public/forge/` is a copy of the output of `npm run build:demo` in liltaya/forge. To update it, build the demo there and replace the folder's contents.
