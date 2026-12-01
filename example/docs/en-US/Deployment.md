---
description: Publishing the built site to GitHub Pages, and the workflow it needs.
---

# Deployment

`pressroom build` writes a folder that any static host can serve. The only thing it needs is a host
that answers a directory address with its `index.html`, which GitHub Pages, Netlify and most object
stores do.

## GitHub Pages

```yaml
name: Deploy site

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: true

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: actions/upload-pages-artifact@v3
        with:
          path: docs/.pressroom/dist
      - uses: actions/deploy-pages@v4
```

## The addresses it writes

```
docs/.pressroom/dist/index.html                      -> redirect to /en-US/
docs/.pressroom/dist/en-US/index.html                -> the home page
docs/.pressroom/dist/en-US/docs/Overview/index.html
docs/.pressroom/dist/en-US/docs/index.html           -> redirect to the first page
docs/.pressroom/dist/404.html
docs/.pressroom/dist/sitemap.xml
docs/.pressroom/dist/robots.txt
docs/.pressroom/dist/favicon.svg
docs/.pressroom/dist/favicon.png
docs/.pressroom/dist/apple-touch-icon.png
docs/.pressroom/dist/og/en-US/home.png
docs/.pressroom/dist/og/en-US/docs/Overview.png
```

## Caching

The asset names carry a content hash, so they can be cached forever. The HTML must not be: a rebuilt
page is the whole point.

```
/assets/*   Cache-Control: public, max-age=31536000, immutable
/*.html     Cache-Control: public, max-age=0, must-revalidate
```

