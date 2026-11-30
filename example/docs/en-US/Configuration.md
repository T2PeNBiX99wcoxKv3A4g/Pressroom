---
description: Every field of site.config.mjs and what a theme can override.
---

# Configuration

Everything a project states lives in `site.config.mjs`. It is plain JavaScript, so the build reads it
with Node before Vite does anything.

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
| `releases` | Where Download points; defaults to the latest release. |
| `latestRelease` | A different API endpoint for the version badge. |
| `languages` | The language ids, in the order the picker shows them. |
| `defaultLanguage` | The language the site opens in, and the fallback for pages. |
| `docs` | The page list: `{slug, group, source?, remote?}`. |
| `pages` | Extra routes a project registers in `theme.mjs`. |
| `search` | Builds the search index (default `true`). |
| `lastUpdated` | Reads the commit date of every page with git. |
| `editLink` | `{pattern, text}`; `:path` becomes the page's file. |
| `og` | `{enabled, image?, template?}` for the preview pictures. |
| `theme` | `{preset, accent, radius, dark, light, code}`. |

## Pages

```js
docs: [
    {slug: "Overview", group: "start"},
    {slug: "Changelog", group: "history", source: "../CHANGELOG.md", remote: "main/CHANGELOG.md"},
]
```

`source` builds a page from a file the repository already owns, so a changelog written by a release
workflow is not copied into the site. `remote` is read in the browser, so a site built a release ago
still shows the newest text; the built copy is what a failed request leaves on screen.

## Groups

A group is a sidebar heading. Its text comes from the language file:

```js
// i18n/en-US.mjs
export default {
    docs: {start: "Getting started", history: "History"},
};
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
