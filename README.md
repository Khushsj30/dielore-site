# Dielore website

Source for the Dielore website, built with React, TypeScript and Vite. The output is static files, with no server or database.

## Run locally

Use Node 22.

    npm ci --ignore-scripts
    npm run dev

To check the production build:

    npm run build
    npm run preview

## Edit

All copy and contact details are in `src/content/site.ts`. Every page is also written to HTML at build time by `src/prerender.tsx` and `tools/meta.mjs`, so components must not use `document` while rendering.

The Ibex result comes from one recorded grouping: 33 failed test runs from 8 planted bugs, one bug per build. It is not a benchmark score.

## Test

`tools/finaltest.py` needs Python with Playwright. Set `CHROME_PATH` to use a specific Chrome or Chromium.

    python -X utf8 tools/finaltest.py

## Publish

In Settings, under Pages, set the source to GitHub Actions. Then run "Deploy Dielore to GitHub Pages" from the Actions tab. It never runs by itself.

The workflow takes the site address from the Pages settings, so it also works with a custom domain. Run it again after changing the domain.
