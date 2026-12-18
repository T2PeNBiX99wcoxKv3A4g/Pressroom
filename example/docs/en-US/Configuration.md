---
description: Every field of docs/.pressroom/config.mjs and what a theme can override.
---

# Configuration

Everything a project states lives in `docs/.pressroom/config.mjs`. It is a script, so the build reads
it with Node before Vite does anything, and anything that can be computed can be written down.

## The site

| Field | What it does |
| --- | --- |
| `name` | The product name in the bar, the titles and the preview pictures. |
| `tagline` | One line under the name on the home page. |
| `description` | What a search result and a link preview say. |
| `url` | The published address. The path becomes the base: `/MyApp/`. |
| `base` | Overrides the base without changing the address. |
| `icon` | `./icon.svg` from `public/`, used in the bar and in preview pictures. |
| `favicon` | The tab icon; defaults to `icon`, and the build writes the three files. |
| `repository` | The GitHub link in the bar. |
| `version` | The version shown in the bar as soon as the page opens; a newer release replaces it when the browser can read it. A failed or rate-limited check leaves this value on screen. |
| `releases` | Where Download points; defaults to the latest release. |
| `latestRelease` | A different API endpoint for the live version check. |
| `defaultLanguage` | The language the site opens in, and the fallback for pages. |
| `groups` | The sidebar: `{id, docs: [slug, …]}`, in order. |
| `pages` | Extra routes a project registers in `theme/index.mjs`. |
| `data` | Anything a page needs that is not text; the config computes it, the page reads it. |
| `search` | Builds the search index (default `true`). |
| `lastUpdated` | Reads the commit date of every page with git. |
| `editLink` | On when the site has a `repository`: it derives `<repository>/edit/<branch>/<file>`. `{pattern, text}` writes the address itself, `false` leaves it out. |
| `feedback` | On when the site has a `repository`: the "found a mistake" link. `{url, label}` points it elsewhere, `false` leaves it out. |
| `og` | `{enabled, image?, template?}` for the preview pictures. |
| `theme` | `{preset, accent, radius, dark, light, code}`. |

The languages are the keys of `docs/.pressroom/labels.mjs`, not a field here. The entry page picks
the one a reader has not chosen: their remembered choice, then the browser's own languages, then the
default.

## The sidebar

```js
export default defineSite(({pages}) => ({
    groups: [
        {id: "start", docs: ["Overview", "Installation"]},
        // Every other file, in the order the folder lists them.
        {id: "guide", docs: pages["en-US"].filter((slug) => !["Overview", "Installation"].includes(slug))},
    ],
}));
```

A group is a sidebar heading, and its text comes from the language file:

```js
// docs/.pressroom/labels.mjs
export const labels = {
    "en-US": {docs: {start: "Getting started", guide: "Guide"}},
};
```

## The landing page

Without a file, `/<language>/` is drawn from `config.mjs` and `labels.home`. A language that wants to
write it by hand drops `index.md` beside its pages:

```
docs/en-US/index.md      renders at /en-US/
```

It is not listed in the sidebar, `./Page.md` links still resolve, and a language without one keeps the
generated page — the template is the fallback, not another language's prose.

## A page from a file the repository owns

```js
groups: [{id: "history", docs: ["Changelog"]}],
sources: {
    Changelog: {file: "../CHANGELOG.md", remote: "main/CHANGELOG.md"},
},
```

`file` builds the page from a file that already exists, so a changelog written by a release workflow is
not copied into the site. `remote` is read in the browser: the built body paints at once, the newest
text replaces it when the request is answered, and a failed request leaves the built copy on screen.

The page keeps the file's first heading as its name. A language that wants its own name gives it in
`labels.titles`, by slug; the sidebar, the tab and the heading then all say it:

```js
"ja-JP": {
    titles: {Changelog: "変更履歴"},
},
```

## Colours

```js
theme: {
    preset: "ocean",          // midnight, ocean, moss, rose
    accent: "#7aa2ff",        // overrides the preset
    radius: 12,
    dark: {background: "#0b0a10"},
    light: {background: "#f7f9ff"},
}
```

A preset supplies both appearances, so the switch keeps working when only one colour is overridden.

## Frontmatter

A page may set a few fields itself:

```markdown
---
title: A different title
description: What a search result says
outline: false
lastUpdated: false
---
```

`outline: false` removes the right-hand column for a page where a list of headings helps nobody.
