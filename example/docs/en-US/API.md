---
description: Every export of the package, and what each one does.
---

# API

Two entry points: the config helpers (plain Node, imported by `config.mjs`) and the client (React,
imported by a page or the theme).

## Config helpers

```js
import {defineSite, defineTheme, presets, tokens, baseOf, absolute} from "@t2penbix99wcoxkv3a4g/pressroom";
```

| Export | What it does |
| --- | --- |
| `defineSite(config or fn)` | Completes a site: defaults, the flat `docs` list built from `groups`/`sections`, `pages`, `data`. A function is called with `{root, configDir, languages, pages, title}`. |
| `defineTheme(theme)` | Completes a theme: the preset's two palettes, flat colour keys as the dark palette, defaults for radius/width/sidebar/fonts. |
| `presets` | `midnight`, `ocean`, `moss`, `rose` — each with `accent`, `accentStrong`, `dark`, `light`. |
| `tokens` | The palette keys (`background`, `card`, `textPrimary`, …) used by the flat form. |
| `baseOf(url)` | `/MyApp/` for `https://user.github.io/MyApp/`, `/` for an origin. |
| `absolute(url, base, path)` | A full address from a route. |

A build-time helper lives beside them:

```js
import {collectFiles} from "@t2penbix99wcoxkv3a4g/pressroom/collect";
```

`collectFiles({directory, extension, comment, repository, branch, folder, scheme})` turns a folder into
`{name, description, source, install}` entries, for a page that lists files.

## Client

```tsx
import {
    Link, useSite, useCopy, useLanguage, useRouter, useDocs, useDoc, useHome, useOutline,
    useTokens, useSiteData, useHead, withBase, docPath, homePath, pagePath, parsePath, translate,
} from "@t2penbix99wcoxkv3a4g/pressroom/client";
```

### Hooks

| Hook | Returns |
| --- | --- |
| `useSite()` | The configuration (`site.config` as the build normalised it). |
| `useCopy()` | The labels of the open language. |
| `useLanguage()` | `{language, languages, setLanguage}`. |
| `useRouter()` | `{route, page, home, pending, navigate, prefetch, docs, languages, base, groupLabel, neighbours}`. |
| `useDocs()` | The pages of the open language, in sidebar order. |
| `useDoc()` | The open page, or `null`. |
| `useHome()` | The hand-written landing page of this language, or `null`. |
| `useOutline()` | The `{id, text, depth}` headings of the open page. |
| `useTokens()` | The colours of the active appearance. |
| `useSiteData(key)` | A value the config put under `data[key]`. |
| `useHead(head)` | Overrides the page's title, description or picture. |

### Components

| Component | Takes |
| --- | --- |
| `Link` | `href` and any anchor props; navigates in place and prefetches on hover. |
| `Header`, `Footer` | Nothing. |
| `Sidebar` | `{open?, onClose?}` — on a phone it is a drawer. |
| `Outline` | Nothing; the outline column. |
| `Pager` | Nothing; previous and next. |
| `SearchDialog` | `{onClose, onOpenPage, closing?}`. |
| `HomePage`, `DocPage` | Nothing; the two page templates. |

### URL helpers

| Function | Gives |
| --- | --- |
| `withBase(path)` | The deployment prefix plus a route. |
| `withoutBase(pathname)` | The route without the prefix. |
| `homePath(language)` | `/<language>/` |
| `docPath(language, section, slug)` | `/<language>/<section>/<slug>/` |
| `pagePath(language, key)` | `/<language>/<key>/` |
| `parsePath(pathname)` | `{kind: "home"｜"doc"｜"page"｜"redirect"｜"notfound", …}` |
| `translate(route, language)` | The same page in another language. |

### The theme module

```js
// docs/.pressroom/theme/index.mjs
export default {
    pages: {downloads: DownloadPage},   // /<language>/downloads/
    home: Landing,                     // replaces the landing page
    icons: {features: [...], platforms: [...]},
    slots: {header, footer, banner, sidebar, outline, pager, search, notFound,
            pageStart, pageEnd, docStart, docEnd},
    Layout: ({children}) => ...,
    enhance: ({site, labels, language, path, navigate, prefetch}) => {},
    onRouteChange: (path) => {},
    css: ["/extra.css"],
};
```

Any `.css` or `.scss` file under `theme/` is bundled after the framework's own stylesheet.

## Command line

| Command | What it does |
| --- | --- |
| `pressroom dev [dir]` | Serves the site with hot reload (`--port`, `--host`). |
| `pressroom build [dir]` | Writes `.pressroom/dist` (`--out-dir`). |
| `pressroom preview [dir]` | Serves that folder at its base path. |
| `pressroom og [dir]` | Redraws the preview images of a build. |

`dir` defaults to the current folder, and descends into `docs/` when that is where `.pressroom` lives.
