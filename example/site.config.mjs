/**
 * The demo site: what a project writes once. Everything else — the pages, the sidebar, the preview
 * pictures, the sitemap — is produced from this file and the Markdown under `docs/`.
 */
import {defineSite} from "@t2penbix99wcoxkv3a4g/pressroom";

export default defineSite({
    name: "Pressroom",
    tagline: "Documentation that arrives as HTML.",
    description:
        "Pressroom turns Markdown into real pages: one HTML file per address, per language, with the navigation and the preview pictures already built.",
    url: "https://t2penbix99wcoxkv3a4g.github.io/Pressroom/",
    icon: "./icon.svg",
    repository: "https://github.com/T2PeNBiX99wcoxKv3A4g/Pressroom",
    languages: ["en-US", "ja-JP", "zh-Hans", "zh-Hant"],
    defaultLanguage: "en-US",
    appearance: "dark",
    search: true,
    editLink: {pattern: "https://github.com/T2PeNBiX99wcoxKv3A4g/Pressroom/edit/main/example/:path"},
    pages: [{key: "downloads"}],
    theme: {preset: "midnight"},
    platforms: [
        {name: "Node.js 20 or newer", note: "Needed to build the site."},
        {name: "Any static host", note: "GitHub Pages, Netlify, an object store."},
    ],
    docs: [
        {slug: "Overview", group: "start"},
        {slug: "Getting-Started", group: "start"},
        {slug: "Configuration", group: "guide"},
        {slug: "Markdown", group: "guide"},
        {slug: "Deployment", group: "guide"},
    ],
});
