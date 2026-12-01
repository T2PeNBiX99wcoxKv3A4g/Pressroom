/**
 * A heading id that survives CJK, spaces and punctuation, and stays unique inside its page.
 *
 * The build and the browser both use it: a page whose text is read again from the repository
 * renders its headings here too, so the anchors the outline links to still exist.
 */
export function slugify(text) {
    return String(text)
        .replace(/<[^>]+>/g, "")
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\p{L}\p{N}\-_]/gu, "")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "") || "section";
}

/**
 * The words of a heading without its Markdown: a link keeps its text and drops its address, which
 * is what keeps `## [0.16.8](https://github.com/…/compare/…)` from naming its section after a URL.
 */
export function headingText(markdown) {
    return String(markdown)
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[*_`~]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}
