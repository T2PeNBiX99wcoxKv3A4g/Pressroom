# Pressroom

A static site generator and documentation theme for React: **real HTML per page**, prefetched
navigation, labels in JavaScript, and a preview picture drawn for every page.

```bash
npm install @t2penbix99wcoxkv3a4g/pressroom react react-dom
npx pressroom dev
```

---

## Why

A single-page application hides a documentation site behind one `#` address. A search engine sees one
page, a chat app cannot preview a chapter, and every navigation waits for the bundle.

Pressroom writes one HTML file per address, per language, and then hydrates it. The page is readable
before any JavaScript arrives, and moving between pages still does not reload the site.

| | |
| --- | --- |
| **Real URLs** | `/en-US/docs/Getting-Started/` — canonical, `hreflang`, Open Graph and JSON-LD already in the file |
| **Prefetched pages** | a link is fetched on hover or focus, so the next page is already here |
| **JavaScript labels** | `i18n/<language>.mjs`, comments and template strings allowed; pages fall back to the default language |
| **Per-page previews** | a 1200×630 picture is drawn for every page and language, from the site's own theme |
| **Markdown at build time** | tables, code (Shiki), asides and anchors; the browser ships no Markdown parser |
| **Deployment free** | `dist/` is plain files, GitHub Pages included |

## Requirements

- Node.js 20 or newer
- React 19 and React DOM 19 (peer dependencies)

## A site in four files

```
site.config.mjs        name, URL, languages, page list, colours
i18n/en-US.mjs         the labels of one language
docs/en-US/Page.md     the pages themselves
public/                icons and files served as they are
```

```js
// site.config.mjs
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite({
    name: "MyApp",
    url: "https://user.github.io/MyApp/",
    languages: ["en-US", "ja-JP"],
    defaultLanguage: "en-US",
    docs: [
        {slug: "Overview", group: "start"},
        {slug: "Guide", group: "guide"},
    ],
});
```

```js
// i18n/en-US.mjs
export default {
    language: "English",
    nav: {home: "Home", docs: "Documentation", github: "GitHub"},
    docs: {start: "Getting started", guide: "Guide"},
    footer: "Released under the MIT License.",
    theme: {
        outline: "On this page",
        previous: "Previous",
        next: "Next",
        search: "Search",
        appearance: "Appearance",
        language: "Language",
        menu: "Menu",
        notFound: "This page does not exist.",
    },
    home: {
        tagline: "One line under the name.",
        download: "Download",
        documentation: "Documentation",
        whatTitle: "What it is",
        whatText: "A paragraph about the project.",
    },
};
```

```json
{
  "scripts": {
    "dev": "pressroom dev",
    "build": "pressroom build",
    "preview": "pressroom preview"
  }
}
```

`url` also sets the base path: `https://user.github.io/MyApp/` publishes under `/MyApp/`.

## Commands

| Command | What it does |
| --- | --- |
| `pressroom dev [root]` | The site with hot reload (`--port`, `--host`) |
| `pressroom build [root]` | Writes `dist/`: one HTML file per page, the assets, the previews, the sitemap |
| `pressroom preview [root]` | Serves `dist/` at its base path, the way a static host does |
| `pressroom og [root]` | Redraws the preview images of an existing build |

`root` defaults to the current directory and must hold `site.config.mjs`.

## What the build writes

```
dist/index.html                      redirect to /<defaultLanguage>/
dist/en-US/index.html                the home page
dist/en-US/docs/Overview/index.html  one page
dist/en-US/docs/index.html           redirect to the first page
dist/en-US/downloads/index.html      a page registered in theme.mjs
dist/404.html
dist/sitemap.xml                     every page and language, with hreflang alternates
dist/robots.txt                      unless public/robots.txt exists
dist/og/en-US/docs/Overview.png      the page's preview picture
dist/og.png                          the default-language home picture
dist/assets/*                        content-hashed JavaScript and CSS
```

## Configuration

| Field | Default | What it does |
| --- | --- | --- |
| `name` | `"Pressroom"` | The name in the bar, the titles and the pictures |
| `tagline` | `""` | One line under the name on the home page |
| `description` | `tagline` | What a search result and a link preview say |
| `url` | `""` | The published address; its path is the base |
| `base` | from `url` | Overrides the base (`/MyApp/`) |
| `icon` | `""` | `./icon.svg` from `public/`; used in the bar, the tab and preview pictures |
| `favicon` | `icon` | The tab icon; the build writes an SVG, a 32px PNG and a 180px touch icon |
| `repository` | `""` | The GitHub link, and where the version badge reads |
| `releases` | `<repository>/releases/latest` | Where Download points |
| `languages` | every file in `i18n/` | Language ids, in the picker's order |
| `defaultLanguage` | first language | The language the site opens in, and the fallback for pages |
| `docs` | `[]` | The page list: `{slug, group, source?, remote?}` |
| `pages` | `[]` | Extra routes: `{key}` registered in `theme.mjs` |
| `search` | `true` | Builds the search index |
| `lastUpdated` | `false` | Reads each page's commit date with git |
| `editLink` | `null` | `{pattern, text}`; `:path` becomes the page's file |
| `og` | `{enabled: true}` | `{enabled, image?, template?}` |
| `theme` | midnight | `{preset, accent, radius, dark, light, code}` |
| `appearance` | `"dark"` | `"dark"`, `"light"` or `"system"` |
| `screenshots` | `{}` | `{main, popup, gallery: [{src, alt}]}` for the home page |
| `platforms` | `[]` | `{name, note}` cards in the install panel |
| `socialLinks` | `[]` | `{label, href}` in the footer |
| `scriptInstall` | — | Extra home-page action |
| `webView2Url` | — | Turns `{link}` in the install sentence into that address |
| `credits` | `null` | `{url, text}` in the footer |
| `head` | `[]` | Extra tags, as `["meta", {name, content}]` |
| `markdown` | `{externalLinks: true}` | Whether an external link opens in a new tab |

A page may also be built from a file the repository already owns:

```js
docs: [
    {slug: "Changelog", group: "history", source: "../CHANGELOG.md", remote: "main/CHANGELOG.md"},
]
```

`remote` is read again in the browser, so a site built a release ago still shows the newest changelog;
the built copy is what a failed request leaves on screen.

## Pages and Markdown

The page title is its first `#` heading, and the sidebar shows the same text. Frontmatter may set:

```markdown
---
title: A different title
description: What a search result says
outline: false
lastUpdated: false
---
```

- Links are written as `./Page.md` and resolved at build time. A link to a page that `site.config.mjs`
  does not list **fails the build** instead of shipping a dead link.
- `##` and `###` headings become the outline; every heading gets an anchor.
- Code fences are highlighted with Shiki while the site is built, in both appearances at once.
- Asides: `::: tip A title`, `::: warning`, `::: danger`.
- Images go in `public/` and are written as `/icon.svg`.
- A page missing in a language falls back to the default language and is marked `fallback: true` in
  the data, so a theme can hint at it.

## The theme file

`theme.mjs` is optional. It is where anything that is not Markdown joins the site:

```js
import Downloads from "./theme/Downloads.tsx";

export default {
    // Routes at /<language>/<key>/; list the key in site.config.mjs `pages`.
    pages: {downloads: Downloads},
    // Wraps the whole site.
    Layout: ({children}) => <div className="my-site">{children}</div>,
    // Runs once in the browser, after the first page is on screen.
    enhance: ({site, language, navigate, path}) => {
        // A widget, analytics, a DOM tweak: the framework does not mind.
    },
    // Runs after every navigation.
    onRouteChange: (path) => console.log(path),
    // Stylesheets added as URLs, for files served from `public/` or another origin.
    css: ["/extra.css"],
};
```

Every `.css` file under `theme/` is imported by that module, so it is bundled with the site, hashed
and applied after the framework's own sheet:

```
theme/custom.css        overrides and classes for the HTML written in a page
theme/Downloads.tsx     a component used by `pages`
```

Pages may contain raw HTML. A class written there is styled by `theme/custom.css`:

```markdown
<div class="pill-row"><span class="badge">Stable</span></div>
```

## Client API

```tsx
import {
    Link, useSite, useCopy, useLanguage, useRouter, useDocs, useDoc,
    useOutline, useTokens, useHead, withBase, docPath, homePath, pagePath,
} from "@t2penbix99wcoxkv3a4g/pressroom/client";
```

| Export | What it gives |
| --- | --- |
| `useSite()` | The configuration |
| `useCopy()` | The labels of the open language |
| `useLanguage()` | `{language, languages, setLanguage}` |
| `useRouter()` | `{route, page, pending, navigate, prefetch, docs, groupLabel}` |
| `useDocs()` / `useDoc()` | The pages of this language / the open page |
| `useOutline()` | The headings of the open page |
| `useTokens()` | The colour tokens of the active appearance |
| `useHead()` | Overrides this page's title, description or picture |
| `Link` | Internal navigation with prefetch |
| `withBase()` / `docPath()` / `homePath()` / `pagePath()` | Site URLs |
| `Header`, `Sidebar`, `Outline`, `Pager`, `Footer`, `SearchDialog` | The shell's pieces, for a custom layout |

## Preview images

Every page gets a picture, drawn from the site's theme: the site name, the page title, the description
and the address, on the theme's background with its accent glow. Nothing is written by hand, and the
same picture is used for Open Graph, Twitter and the JSON-LD.

```js
theme: {preset: "ocean"},

og: {
    // One picture for every page instead of drawing them.
    image: "cover.png",
    // Or draw them your way; return an SVG string.
    template: ({site, language, label, title, description, route}) => `<svg …>…</svg>`,
}
```

Pictures are cached by their content in `.pressroom/og/`, so a rebuild redraws only what changed, and
`pressroom og` redraws them without rebuilding the site.

The tab icon is made the same way: `favicon.svg`, a 32px `favicon.png` and a 180px
`apple-touch-icon.png` are drawn from `icon` (or from `favicon` when set), and the head links all
three. A project with no picture at all gets its initial on the theme's accent.

## Deploying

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

The asset names carry a content hash, so they can be cached forever; the HTML must not be.

## Coming from `@photino-net-utils/site`

The old package rendered one `index.html` and routed with `#/docs/Page`; `main.tsx` had to call
`renderSite`. In Pressroom there is no `main.tsx`: the CLI owns the entry.

| Old | New |
| --- | --- |
| `src/i18n/*.json` | `i18n/<language>.mjs` |
| `languages: ["en", "ja", "zh-CN", "zh-TW"]` | `["en-US", "ja-JP", "zh-Hans", "zh-Hant"]` |
| `#/docs/Page` | `/<language>/docs/Page/` |
| `npm run generate` | nothing; the CLI builds the pages |
| `src/main.tsx` + `renderSite(...)` | a `site.config.mjs` and `pressroom build` |
| `og.svg` + `generate-og.mjs` | previews drawn per page |

An old `#/docs/Page` link can be kept working with a few lines in the site's own `index.html`
template, or left to the host's redirect rules.

## Development

```bash
npm install
npm install --prefix example
npm run typecheck
npm run build      # builds example/ into example/dist
npm run preview
```

## License

MIT — see [LICENSE](./LICENSE).
