<div align="center">
  <img src="icon.svg" alt="" width="120">
  <h1>Pressroom</h1>
  <p><strong>Documentation that arrives as HTML.</strong></p>
  <p>
    <a href="https://t2penbix99wcoxkv3a4g.github.io/Pressroom/">Website</a> ·
    <a href="https://t2penbix99wcoxkv3a4g.github.io/Pressroom/en-US/docs/Overview/">Documentation</a> ·
    <a href="https://github.com/T2PeNBiX99wcoxKv3A4g/Pressroom/pkgs/npm/pressroom">Package</a>
  </p>
  <p>
    <img alt="" src="https://img.shields.io/github/license/T2PeNBiX99wcoxKv3A4g/Pressroom">
    <img alt="" src="https://img.shields.io/badge/node-%E2%89%A5%2020-informational">
    <img alt="" src="https://img.shields.io/badge/react-19-informational">
    <img alt="" src="https://img.shields.io/badge/markdown-built%20as%20HTML-success">
  </p>
</div>

A static site generator and documentation theme for React: **real HTML per page**, prefetched
navigation, labels in JavaScript, and a preview picture drawn for every page.

```bash
npm install @t2penbix99wcoxkv3a4g/pressroom react react-dom
npx pressroom dev docs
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
| **JavaScript config** | `config.mjs` is a script, so the sidebar can be computed from the files on disk |
| **JavaScript labels** | one `labels.mjs` holds every language; pages fall back to the default language |
| **Per-page previews** | a 1200×630 picture is drawn for every page and language, from the site's own theme |
| **Markdown at build time** | tables, code (Shiki), asides and anchors; a page that re-reads a file from the repository loads a small Markdown chunk in the browser instead |

## Requirements

- Node.js 20 or newer
- React 19 and React DOM 19 (peer dependencies)

## A site is three things

```
docs/                       the site; `pressroom dev docs` points here
  .pressroom/               everything a person edits that is not prose
    config.mjs              name, URL, colours, sidebar
    labels.mjs              the text of every language
    theme/                  optional components, and any .css or .scss beside them
  en-US/Page.md             the pages of one language
  ja-JP/Page.md
  public/                   icons and files served as they are
```

```js
// docs/.pressroom/config.mjs
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite(({pages}) => ({
    name: "MyApp",
    url: "https://user.github.io/MyApp/",
    groups: [
        {id: "start", docs: ["Overview", "Installation"]},
        {id: "guide", docs: pages["en-US"].filter((slug) => !["Overview", "Installation"].includes(slug))},
    ],
}));
```

`defineSite` hands over what the build found: `pages` (the Markdown files of each language, without
`.md`), `title` (a page's H1), `languages` and `root`. Anything that can be computed can be written
down once instead of repeated.

```js
// docs/.pressroom/labels.mjs
export const labels = {
    "en-US": {
        language: "English",
        nav: {home: "Home", docs: "Documentation", github: "GitHub"},
        docs: {start: "Getting started", guide: "Guide"},
        theme: {outline: "On this page", previous: "Previous", next: "Next"},
        home: {tagline: "One line under the name.", download: "Download"},
    },
    "ja-JP": {language: "日本語", /* … */},
};
```

The keys of `labels` are the languages, in the order the picker shows them; the first one is the
default and the fallback for a page a translation has not reached yet.

The entry page picks the language for a reader who has not chosen one: a remembered choice first,
then what the browser asks for (`navigator.languages`, matched by tag, region and, for Chinese, by
script), then the default. Picking one in the header remembers it for the next visit.

A label may carry a link written the Markdown way, and the home page draws it as one:

```js
home: {
    installWindows: "Windows 10 needs the runtime first, from [Microsoft Edge WebView2](https://developer.microsoft.com/microsoft-edge/webview2/).",
},
```

A page whose file the project does not write — a changelog from `sources` — is renamed per language by
`titles`, which the sidebar, the tab and the page's own heading then say:

```js
"ja-JP": {
    titles: {Changelog: "変更履歴"},
},
```

```json
{
  "scripts": {
    "dev": "pressroom dev docs",
    "build": "pressroom build docs",
    "preview": "pressroom preview docs"
  }
}
```

`url` also sets the base path: `https://user.github.io/MyApp/` publishes under `/MyApp/`.

## Commands

| Command | What it does |
| --- | --- |
| `pressroom dev [dir]` | The site with hot reload (`--port`, `--host`) |
| `pressroom build [dir]` | Writes `docs/.pressroom/dist`: one HTML file per page, the assets, the previews, the sitemap |
| `pressroom preview [dir]` | Serves that folder at its base path, the way a static host does |
| `pressroom og [dir]` | Redraws the preview images of an existing build |

`dir` defaults to the current directory, and descends into `docs/` when that is where `.pressroom/`
lives, so `pressroom dev` and `pressroom dev docs` both work from the project root.

## What the build writes

```
docs/.pressroom/dist/index.html                      redirect to /<defaultLanguage>/
docs/.pressroom/dist/en-US/index.html                the home page
docs/.pressroom/dist/en-US/docs/Overview/index.html  one page
docs/.pressroom/dist/en-US/docs/index.html           redirect to the first page
docs/.pressroom/dist/en-US/downloads/index.html      a page registered in theme/index.mjs
docs/.pressroom/dist/404.html
docs/.pressroom/dist/sitemap.xml                     every page and language, with hreflang alternates
docs/.pressroom/dist/favicon.svg
docs/.pressroom/dist/favicon.png
docs/.pressroom/dist/apple-touch-icon.png
docs/.pressroom/dist/og/en-US/docs/Overview.png      the page's preview picture
docs/.pressroom/dist/assets/*                        content-hashed JavaScript and CSS
```

`--out-dir` writes somewhere else.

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
| `repository` | `""` | The GitHub link, and where the version badge reads live releases |
| `version` | `""` | The version the build puts in the badge at once; it stays if the live check fails or is rate limited |
| `releases` | `<repository>/releases/latest` | Where Download points |
| `defaultLanguage` | first `labels` key | The language the site opens in, and the fallback for pages |
| `groups` | `[]` | The sidebar: `{id, docs: [slug, …]}`; a group's text comes from `labels.docs` |
| `sections` | `[]` | Several documentation trees: `[{id, name, groups}]`, each at `/<language>/<id>/<page>/` |
| `pages` | `[]` | Extra routes: `{key}` registered in `theme/index.mjs` |
| `search` | `true` | Builds the search index |
| `lastUpdated` | `false` | Reads each page's commit date with git |
| `editLink` | on | `true` derives `<repository>/edit/<branch>/<file>`; `{pattern, text}` writes the address itself, with `:path` as the page's file; `false` leaves it out |
| `feedback` | on | `true` adds a "found a mistake? open an issue" link; `{url, label}` points it elsewhere; `false` leaves it out |
| `og` | `{enabled: true}` | `{enabled, image?, template?}` |
| `theme` | midnight | `{preset, accent, radius, width, sidebar, dark, light, code}` |
| `appearance` | `"system"` | `"system"` follows the reader's own light or dark setting; `"dark"` or `"light"` fixes it |
| `screenshots` | `{}` | `{main, popup, gallery: [{src, alt}]}` for the home page |
| `platforms` | `[]` | `{name, note}` cards in the install panel |
| `socialLinks` | `[]` | `{label, href}` in the footer |
| `scriptInstall` | — | An extra home-page action: an address, or the key of one of your pages; its glyph can be overridden with `icons.actions.installScript` in `theme/index.mjs` |
| `homeActions` | four built-ins | Ordered hero buttons; each is `{key?, label?, href?, page?, icon?, variant?, target?, hidden?}`, see "The landing page" below |
| `data` | `{}` | Anything a custom page needs; the config computes it, `useSiteData` reads it |
| `credits` | `null` | `{url, text}` in the footer; `creditsUrl` alone works too, with the sentence in the labels |
| `head` | `[]` | Extra tags, as `["meta", {name, content}]` |
| `markdown` | `{externalLinks: true}` | Whether an external link opens in a new tab |

A page may also be built from a file the repository already owns:

```js
groups: [{id: "history", docs: ["Changelog"]}],
sources: {Changelog: {file: "../CHANGELOG.md", remote: "main/CHANGELOG.md"}},
```

`file` builds the page from a file the repository already owns, so a changelog written by a release
workflow is not copied into the site. `remote` is read in the browser, so a site built a release ago
still shows the newest text: the built body paints at once, and the fresh copy replaces it once the
request is answered and rendered — with the Markdown parser loaded only for such a page. A failed
request leaves the built copy on screen.

…or simply pass the whole object instead of a function when nothing needs computing.

## The landing page

`/<language>/` is drawn by the theme from `config.mjs` and `labels.<language>.home`. A language that
would rather write it as Markdown drops an `index.md` beside its pages:

```
docs/en-US/index.md
```

It is rendered like any other page — `./Page.md` links resolve, raw HTML passes through — and it is
not listed in the sidebar. A language without one keeps the generated page, so translating the landing
is optional and never falls back to another language's prose.

### Hero actions

Without configuration the generated landing page shows the four built-in actions (`download`,
`documentation`, `installScript` from `scriptInstall`, and `repository` from `repository`). Set
`homeActions` to replace that row with any buttons, in any order:

```js
// config.mjs
homeActions: [
    {key: "download"},
    {key: "installScript", label: "Install a script", icon: "code"},
    {key: "documentation", hidden: true},
    {key: "scripts", label: "Browse scripts", page: "scripts", icon: "script"},
    {label: "API", href: "/en-US/api/", icon: "book"},
    {label: "Discussions", href: "https://github.com/me/app/discussions", variant: "primary"},
],
```

- A built-in `key` (`download`, `documentation`, `installScript`, `repository`) inherits that
  action's link, label and glyph; any field on the entry overrides it, and `hidden` drops the entry.
  Any other `key` adds a new button.
- `key` also reads `labels.<language>.home[key]` when the entry has no literal `label`, so a site
  can translate custom buttons too.
- `href` is a link (`/`-relative paths get the site base prepended; `https:`, `//`, `mailto:` and
  `#` stay as written). `page` links a registered page at `/<language>/<page>/`.
- `icon` is a built-in glyph name (`home`, `book`, `docs`, `code`, `script`, `download`, `github`,
  `search`, `globe`, `sun`, `moon`, `menu`, `close`, `arrow`, `external`, `copy`, `check`,
  `chevronDown`) or a key in `theme/icons`'s `icons.actions` map. `icon: null` hides the mark.
  A glyph registered as `icons.actions[key]` in `theme/index.mjs` wins when the entry omits `icon`.
  The built-in `installScript` action has no glyph unless one is registered or `icon` is set.
- `variant` is `"primary"` for the filled button and `"default"` for the outline button. External
  links open in a new tab unless `target: "_self"` says otherwise.

A custom `theme.home` can compose the built-in landing instead of replacing it: `HomePage` draws the
whole default landing, `HomeActions` draws just the configured action row, and `useHomeActions()`
returns the resolved actions (`{key, label, href, target, variant, icon}`) for a custom hero. The
`homeStart` and `homeEnd` slots add a block above or below the landing page, including a written
`index.md`, without replacing it.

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

- Links are written as `./Page.md` and resolved at build time. A link to a page the sidebar lists
  nowhere **fails the build** instead of shipping a dead link.
- `##` and `###` headings become the outline; every heading gets an anchor.
- Code fences are highlighted with Shiki while the site is built, in both appearances at once.
- Asides: `::: tip A title`, `::: warning`, `::: danger`.
- Raw HTML passes through, so a class written in a page is styled by `theme/custom.css`.
- Images go in `public/` and are written as `/icon.svg`.
- A page missing in a language falls back to the default language and is marked `fallback: true` in
  the data, so a theme can hint at it.

## The theme folder

`docs/.pressroom/theme/` is optional. Every `.css` or `.scss` in it is bundled after the framework's own
sheet, so a project can use variables and nesting there;
`index.mjs` is where anything that is not Markdown joins the site:

```js
// docs/.pressroom/theme/index.mjs
import Downloads from "./Downloads.tsx";
import {icons} from "./icons.tsx";

export default {
    // Routes at /<language>/<key>/; list the key in config.mjs `pages`.
    pages: {downloads: Downloads},
    // Replaces the landing page ahead of a written index.md.
    home: MyLanding,
    // Glyphs for the cards, and optional overrides for the home action buttons.
    icons,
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

`icons` may also override the header and landing-page marks, each as a React component taking an
optional `size` prop:

```tsx
// docs/.pressroom/theme/icons.tsx
import {MyInstallGlyph} from "./MyInstallGlyph";

export const icons = {
    features: [/* ... */],
    platforms: [/* ... */],
    // Keyed by an action key or an icon name; any name a homeActions entry uses works here.
    // The built-in install-script action starts without a glyph.
    actions: {installScript: MyInstallGlyph},
    // home, docs, github, and the key of any page or extraNav entry.
    nav: {scripts: MyScriptGlyph},
};
```

`null` hides a mark, and a key left out keeps the framework's built-in glyph. A custom `theme.home`
component can wrap the built-in `HomePage` exported from the client entry, so a landing page can add
a banner above or below the standard hero without rebuilding it and without recursing.

`index.mjs` is a `.mjs` file, so a component with JSX lives beside it in a `.tsx` and is imported,
as `Downloads.tsx` and `icons.tsx` are above.

```
theme/index.mjs      the theme module above
theme/Downloads.tsx  a component used by `pages`
theme/custom.css      overrides, and classes for the HTML written in a page
(theme/custom.scss works the same)
```

## Several documentation trees

A site may carry more than one documentation tree — one per package, add-on or product — each with its
own sidebar and its own pages:

```js
sections: [
    {id: "localization", name: "Localization", groups: [{id: "start", docs: ["Overview", "Keys"]}]},
    {id: "utils", name: "Utils", groups: [{id: "start", docs: ["Overview", "Patches"]}]},
],
```

The pages live in one folder per section (`docs/en-US/localization/Overview.md`), the addresses carry
the section (`/en-US/localization/Keys/`), and the sidebar lists the open tree with the others above it.
Previous/next stay inside the tree. A site with a single `groups` list keeps `/en-US/docs/<page>/` and
flat files.

The footer is drawn on the landing page only; a project that wants it everywhere can put its own in
`slots.footer`.

## A page of your own

A page is a route (`/<language>/<key>/`) plus a component, and it may carry any data the config computed:

```js
// config.mjs
import {collectFiles} from "@t2penbix99wcoxkv3a4g/pressroom/collect";

export default defineSite(() => ({
    pages: [{key: "scripts"}],
    data: {
        scripts: collectFiles({
            directory: "files",
            repository: "https://github.com/me/app",
            branch: "main",
            folder: "files",
            scheme: "app://install?url=",
        }),
    },
}));
```

```tsx
// theme/Scripts.tsx
import {useSiteData} from "@t2penbix99wcoxkv3a4g/pressroom/client";

interface Entry {
    name: string;
    description: string;
    source: string;
    install: string;
}

export default function Scripts() {
    const files = useSiteData<Entry[]>("scripts") ?? [];

    return <ul>{files.map((file) => <li key={file.name}><a href={file.install}>{file.name}</a></li>)}</ul>;
}
```

```js
// theme/index.mjs
import Scripts from "./Scripts.tsx";

export default {pages: {scripts: Scripts}};
```

`data` is plain JSON: the config runs in Node, so it can read files itself or with `collectFiles`, and
the browser receives the result. Nothing about `scripts` — or any other page — lives in the framework.

## The shell, piece by piece

`slots` replaces any part of the shell with a component of the project's own. Anything left out stays
the framework's:

```js
// theme/index.mjs
import Feedback from "./Feedback.tsx";
import {Header, Sidebar} from "@t2penbix99wcoxkv3a4g/pressroom/client";

export default {
    slots: {
        header: MyHeader,        // the bar, entirely
        footer: MyFooter,
        banner: Announcement,    // between the bar and the page
        sidebar: MyTree,         // gets {open, onClose} like the built-in
        outline: MyOutline,
        pager: MyPager,
        search: MySearch,        // gets {onClose, onOpenPage}
        notFound: MyMissing,
        pageStart: Above,        // inside <main>, before the page
        pageEnd: Below,
        homeStart: HomeBanner,   // on the landing page, before its content
        homeEnd: HomeFooterAd,   // and after it, including a written index.md
        docStart: Intro,         // inside the article, before the Markdown
        docEnd: Feedback,        // and after it
    },
};
```

A slot can wrap the built-in instead of rewriting it, because every piece is exported:

```tsx
import {Header} from "@t2penbix99wcoxkv3a4g/pressroom/client";

export function MyHeader() {
    return <><div className="announcement">…</div><Header/></>;
}
```

| Exported piece | What it draws |
| --- | --- |
| `Header`, `Footer` | The bar and the line under the page |
| `Sidebar`, `Outline`, `Pager` | The docs tree, the headings, the previous/next links |
| `SearchDialog` | The search dialog |
| `Link` | Internal navigation with prefetch |
| `HomePage`, `HomeActions`, `DocPage` | The page templates and the configured hero action row |
| `useHomeActions()` | Resolved hero actions (`{key, label, href, target, variant, icon}`) |
| `glyphs`, `HomeIcon`, `BookIcon`, ... | Built-in inline glyphs, also usable from custom pages |

Between `slots`, `pages`, `home`, `icons`, `Layout`, `enhance` and a stylesheet in `theme/`, nothing in
the rendered page is fixed by the framework.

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
| `useHomeActions()` | The landing page's resolved hero actions |
| `useSiteData(key)` / `useLabels(key)` | `config.data[key]` / a block of the open language's labels |
| `withBase()` / `docPath()` / `homePath()` / `pagePath()` | Site URLs |
| `glyphs` | Built-in glyph components by name; each icon is exported by name too |
| `Header`, `Sidebar`, `Outline`, `Pager`, `Footer`, `SearchDialog`, `HomePage`, `HomeActions`, `DocPage` | The shell and page pieces, for a custom layout |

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

Pictures are cached by their content in `.pressroom/.cache/og/`, so a rebuild redraws only what
changed, and `pressroom og` redraws them without rebuilding the site.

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
          path: docs/.pressroom/dist
      - uses: actions/deploy-pages@v4
```

The asset names carry a content hash, so they can be cached forever; the HTML must not be.

## Coming from `@photino-net-utils/site`

The old package rendered one `index.html` and routed with `#/docs/Page`; `main.tsx` had to call
`renderSite`. In Pressroom there is no `main.tsx`: the CLI owns the entry.

| Old | New |
| --- | --- |
| `src/i18n/*.json` | `docs/.pressroom/labels.mjs` (add `language: "English"` so the picker is not the id) |
| `languages: ["en", "ja", "zh-CN", "zh-TW"]` | the keys of `labels`: `en-US`, `ja-JP`, `zh-Hans`, `zh-Hant` |
| `#/docs/Page` | `/<language>/docs/Page/` |
| `site.config.mjs` at the root | `docs/.pressroom/config.mjs` |
| `docs/<language>` | `docs/<language>` |
| `docs: [{slug, group, source, remote}]` | `groups: [{id, docs: [slug]}]` + `sources: {Slug: {file, remote}}` |
| flat `theme: {background, card, …}` | still accepted: those colours become the dark palette |
| `home.platforms` in the labels | still accepted, or move them to `platforms` in the config |
| `creditsUrl` + `creditsBefore/Link/After` | still accepted |
| `site.icons.tsx` (`SiteIcons`) | `docs/.pressroom/theme/icons.tsx` exported as `icons` |
| `extraNav` + a page of its own | `pages: [{key}]` + a component in `theme/index.mjs` |
| `scripts` page (scanned files) | `data.scripts = collectFiles({…})` + your own page; see below |
| `npm run generate` | nothing; the CLI builds the pages |
| `og.svg` + `generate-og.mjs` | previews drawn per page |

## Development

```bash
npm install
npm install --prefix example
npm run typecheck
npm run build      # builds example/docs into example/docs/.pressroom/dist
npm run preview
```

## License

MIT — see [LICENSE](./LICENSE).
