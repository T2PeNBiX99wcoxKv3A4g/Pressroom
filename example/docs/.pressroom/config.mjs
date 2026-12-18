/**
 * The site's configuration: a script, not a form. `defineSite` hands over what the build found on disk,
 * so anything that can be computed can be written down instead of repeated.
 *
 *   pages    the Markdown files of each language, without the `.md`
 *   title    the H1 of a page, which is also what the sidebar shows
 *
 * The language list comes from `labels.mjs`; the first block is the default language.
 */
import {readFileSync} from "node:fs";
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

const start = ["Overview", "Getting-Started"];

// The release workflow writes the published version here before Pages builds the site.
const version = readFileSync(new URL("../../../.version", import.meta.url), "utf8").trim();

export default defineSite(({pages}) => ({
    name: "Pressroom",
    tagline: "Documentation that arrives as HTML.",
    description:
        "Pressroom turns Markdown into real pages: one HTML file per address, per language, with the navigation and the preview pictures already built.",
    url: "https://t2penbix99wcoxkv3a4g.github.io/Pressroom/",
    icon: "./icon.svg",
    repository: "https://github.com/T2PeNBiX99wcoxKv3A4g/Pressroom",
    version,
    defaultLanguage: "en-US",
    appearance: "dark",
    search: true,
    editLink: {pattern: "https://github.com/T2PeNBiX99wcoxKv3A4g/Pressroom/edit/main/example/docs/:path"},
    // Set this to `false` to leave the "found a mistake" link out.
    feedback: true,
    pages: [{key: "downloads"}],
    theme: {preset: "midnight"},

    // Anything a page needs that is not text. The config computes it, the page reads it back with
    // `useSiteData("downloads")`; nothing about this shape belongs to the framework.
    data: {
        downloads: [
            {
                name: "npm",
                command: "npm install @t2penbix99wcoxkv3a4g/pressroom",
                href: "https://www.npmjs.com/package/@t2penbix99wcoxkv3a4g/pressroom",
            },
            {
                name: "Git",
                command: "git clone https://github.com/T2PeNBiX99wcoxKv3A4g/Pressroom.git",
                href: "https://github.com/T2PeNBiX99wcoxKv3A4g/Pressroom",
            },
        ],
    },
    platforms: [
        {name: "Node.js 20 or newer", note: "Needed to build the site."},
        {name: "Any static host", note: "GitHub Pages, Netlify, an object store."},
    ],

    // The sidebar: the two pages everybody reads first, then every other file, in the order the
    // files sort in. A page added to `en-US/` appears here without touching this list.
    groups: [
        {id: "start", docs: start},
        {id: "guide", docs: pages["en-US"].filter((slug) => !start.includes(slug))},
    ],
}));


