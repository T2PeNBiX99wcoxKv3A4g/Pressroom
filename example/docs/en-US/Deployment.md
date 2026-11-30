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
          path: dist
      - uses: actions/deploy-pages@v4
```

## The addresses it writes

```
dist/index.html                  -> redirect to /en-US/
dist/en-US/index.html            -> the home page
dist/en-US/docs/Overview/index.html
dist/en-US/docs/index.html       -> redirect to the first page
dist/404.html
dist/sitemap.xml
dist/robots.txt
dist/og/en-US/home.png
dist/og/en-US/docs/Overview.png
```

## Old hash links

A site that used to live at `/#/docs/Page` can keep its old links working with a few lines in
`index.html`:

```html
<script>
    if (location.hash.startsWith("#/docs/")) {
        location.replace(`/en-US/docs/${location.hash.slice(7)}/`);
    }
</script>
```

## Caching

The asset names carry a content hash, so they can be cached forever. The HTML must not be: a rebuilt
page is the whole point.

```
/assets/*   Cache-Control: public, max-age=31536000, immutable
/*.html     Cache-Control: public, max-age=0, must-revalidate
```
