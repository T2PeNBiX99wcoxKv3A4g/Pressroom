---
description: The theme folder, the slots, the colours and the pages a project adds.
---

# Customising

Everything the framework draws can be replaced, extended or restyled, and nothing has to be forked.

## The theme folder

```
docs/.pressroom/theme/
  index.mjs      the module below
  Downloads.tsx  a component it imports
  custom.css     rules bundled after the framework's sheet
```

```js
import Downloads from "./Downloads.tsx";

export default {
    pages: {downloads: Downloads},   // /<language>/downloads/
};
```

`index.mjs` is a `.mjs` file, so a component with JSX lives beside it and is imported.

## Slots

A slot replaces one piece of the shell; anything left out stays the framework's own.

```js
export default {
    slots: {
        header: MyHeader,     // the bar, entirely
        footer: MyFooter,
        banner: Announcement, // between the bar and the page
        sidebar: MyTree,      // {open, onClose}
        outline: MyOutline,
        pager: MyPager,
        search: MySearch,     // {onClose, onOpenPage}
        notFound: MyMissing,
        pageStart: Above,     // inside <main>, around the page
        pageEnd: Below,
        docStart: Intro,      // inside the article, around the Markdown
        docEnd: Feedback,
    },
};
```

Each built-in is exported, so a slot can wrap one instead of rewriting it:

```tsx
import {Header} from "@t2penbix99wcoxkv3a4g/pressroom/client";

export function MyHeader() {
    return <><div className="announcement">…</div><Header/></>;
}
```

## The landing page

Three ways, in this order of precedence:

1. `home` in the theme module — a component that draws whatever it likes.
2. `docs/<language>/index.md` — Markdown, rendered in the page's own measure.
3. nothing — the theme draws it from `config.mjs` and the labels.

## Colours and shape

```js
theme: {
    preset: "ocean",     // midnight, ocean, moss, rose
    accent: "#7aa2ff",
    radius: 12,
    width: 1440,
    sidebar: 250,
    dark: {background: "#0b0a10"},
    light: {background: "#f7f9ff"},
}
```

A preset supplies both palettes; the flat form (`theme.background`, `theme.card`, …) is taken as the
dark palette, which is what the older sites in this family write.

## Stylesheets

Every `.css` or `.scss` under `theme/` is bundled after the framework's sheet, so a rule of the same
specificity wins. The documented classes are stable: `.pr-shell`, `.pr-header`, `.pr-nav`, `.pr-sidebar`,
`.pr-doc__body`, `.pr-code`, `.pr-pager`, `.pr-footer`, `.pr-search`, `.pr-outline`.

## Several documentation trees

```js
sections: [
    {id: "localization", name: "Localization", groups: [{id: "start", docs: ["Overview", "Keys"]}]},
    {id: "utils", name: "Utils", groups: [{id: "start", docs: ["Overview", "Patches"]}]},
],
```

Pages live in `docs/<language>/<section>/`, addresses carry the section, the sidebar lists the open
tree with the others above it, and previous/next stay inside the tree. A site with a single `groups`
list keeps the flat layout and `/en-US/docs/<page>/`.

## Data for a page

```js
export default defineSite(() => ({
    pages: [{key: "scripts"}],
    data: {scripts: collectFiles({directory: "files", repository, branch: "main", folder: "files"})},
}));
```

```tsx
const files = useSiteData<Entry[]>("scripts") ?? [];
```

The config runs in Node, so it can read files; the browser receives the result as plain JSON.

## In the browser

```js
export default {
    enhance({site, language, path, navigate, prefetch}) {
        // once, after the first page is on screen: a widget, analytics, a DOM tweak
    },
    onRouteChange(path) {
        // after every navigation
    },
};
```
