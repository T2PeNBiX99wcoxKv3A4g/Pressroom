// Turns one Markdown file into the HTML a page shows, plus the title, the outline and the text the
// search index and the preview image use. Everything happens in Node while the site is built, so the
// browser receives finished markup and ships no Markdown parser.
import {Marked} from "marked";
import {createHighlighter} from "shiki";

/** Shiki is expensive to start, so one highlighter serves every page and loads languages on demand. */
let highlighterPromise = null;

function highlighter() {
    highlighterPromise ??= createHighlighter({
        themes: ["github-dark-default", "github-light-default"],
        langs: [],
    });

    return highlighterPromise;
}

/** A heading id that survives CJK, spaces and punctuation, and stays unique inside its page. */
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

/** `---` frontmatter, read without pulling a YAML parser in for the few keys a page may set. */
export function frontmatter(source) {
    const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(source);
    if (!match) return {data: {}, body: source};

    const data = {};
    for (const line of match[1].split(/\r?\n/)) {
        const field = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
        if (!field) continue;

        const [, key, raw] = field;
        const value = raw.trim().replace(/^["'](.*)["']$/, "$1");
        data[key] = value === "true" ? true : value === "false" ? false : value;
    }

    return {data, body: source.slice(match[0].length)};
}

/** A rough plain-text version of a page, for the search index and the meta description. */
export function plainText(markdown, limit = 160) {
    const text = markdown
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/^---[\s\S]*?---/, " ")
        .replace(/`[^`]*`/g, " ")
        .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/[#>*_~|-]+/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    return limit > 0 && text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
}

/** The page title is its first H1, so the sidebar, the browser tab and the image agree. */
function firstHeading(markdown) {
    const line = markdown.split(/\r?\n/).find((entry) => /^#\s+\S/.test(entry));
    return line ? line.replace(/^#\s+/, "").trim() : "";
}

const containerStart = /^:::+\s*(\w+)?\s*(.*)$/;

/**
 * `::: tip Title` … `:::` becomes a styled aside. The body is Markdown again, and a fenced code block
 * inside does not close the container.
 */
export function containers(markdown) {
    const output = [];
    let aside = null;
    let fence = false;

    for (const line of markdown.split(/\r?\n/)) {
        if (/^\s*(```|~~~)/.test(line)) fence = !fence;

        const start = fence ? null : containerStart.exec(line);
        if (start) {
            if (aside) {
                output.push(asideHtml(aside));
                aside = null;
            } else {
                aside = {kind: (start[1] ?? "tip").toLowerCase(), title: start[2] ?? "", body: []};
            }
            continue;
        }

        if (aside) aside.body.push(line);
        else output.push(line);
    }

    if (aside) output.push(asideHtml(aside));

    return output.join("\n");
}

function asideHtml({kind, title, body}) {
    const heading = title ? `<p class="pr-aside__title">${title}</p>` : "";
    return `\n<div class="pr-aside pr-aside--${kind}">${heading}\n\n${body.join("\n")}\n\n</div>\n`;
}

const escapeHtml = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/**
 * One renderer per page, because the links and the language are page specific. `resolve` turns a
 * Markdown link target into a site URL and reports a page it cannot find.
 */
export function createRenderer({resolve, code = {}, externalLinks = true}) {
    const marked = new Marked({gfm: true, async: false});
    const headings = [];
    const used = new Map();

    marked.use({
        renderer: {
            heading(token) {
                const inner = this.parser.parseInline(token.tokens);
                const text = token.text.replace(/[*_`~[\]]/g, "").trim();

                let id = slugify(text);
                const seen = used.get(id) ?? 0;
                used.set(id, seen + 1);
                if (seen > 0) id = `${id}-${seen + 1}`;

                // The outline and the section map only follow h2 and h3; every heading gets an anchor.
                if (token.depth > 1 && token.depth <= 3) headings.push({id, text, depth: token.depth});

                return `<h${token.depth} id="${escapeHtml(id)}">${inner}` +
                    `<a class="pr-anchor" href="#${escapeHtml(id)}" aria-hidden="true">#</a>` +
                    `</h${token.depth}>`;
            },

            code(token) {
                return codeBlock(token.text, token.lang ?? "", code);
            },

            link(token) {
                const href = resolve(token.href);
                const external = /^(https?:)?\/\//i.test(href);
                const target = external && externalLinks ? ` target="_blank" rel="noreferrer"` : "";

                return `<a href="${escapeHtml(href)}"${target}>${this.parser.parseInline(token.tokens)}</a>`;
            },

            image(token) {
                const src = resolve(token.href, {image: true});
                const title = token.title ? ` title="${escapeHtml(token.title)}"` : "";

                return `<img src="${escapeHtml(src)}" alt="${escapeHtml(token.text ?? "")}"${title} loading="lazy" decoding="async">`;
            },
        },
    });

    return {
        headings,
        parse: (source) => marked.parse(containers(source)) ?? "",
    };
}

/**
 * The fence info line carries the language plus what VitePress allows: `js{1,3-4} [app.js]` marks
 * lines, and `// [!code ++]` marks a change. Both are read here and removed before highlighting.
 */
function fenceInfo(info = "") {
    const language = (info.match(/^[\w+#.-]*/)?.[0] ?? "") || "text";
    const ranges = /\{([\d,\-\s]+)\}/.exec(info);
    const title = /\[([^\]]+)\]/.exec(info);
    const lines = new Set();

    for (const part of (ranges?.[1] ?? "").split(",")) {
        const [from, to] = part.split("-").map((value) => Number(value.trim()));
        if (!from) continue;

        for (let line = from; line <= (to || from); line++) lines.add(line);
    }

    return {language, lines, title: title?.[1]?.trim() ?? ""};
}

/** Reads the `[!code …]` markers and takes them out of the text the reader sees. */
function decorations(source) {
    const classes = new Map();
    const add = (line, name) => classes.set(line, `${classes.get(line) ?? ""} ${name}`.trim());

    const cleaned = source.split("\n").map((text, index) => {
        const marker = /\s*\/\/\s*\[!code (highlight|\+\+|--|focus|warning|error)\]\s*$/.exec(text);
        if (!marker) return text;

        const kind = marker[1];
        add(index + 1, kind === "++" ? "diff add" : kind === "--" ? "diff remove" : kind);
        return text.slice(0, marker.index);
    });

    return {source: cleaned.join("\n"), classes};
}

function codeBlock(source, rawInfo, options) {
    const {language, lines, title} = fenceInfo(rawInfo);
    const marked = decorations(source);
    const label = title || language;

    const bar = `<div class="pr-code__bar"><span>${escapeHtml(label)}</span>` +
        `<button class="pr-copy" type="button" data-copy>Copy</button></div>`;

    return `<div class="pr-code">${bar}${highlightSync(marked.source, language, options, lines, marked.classes)}</div>`;
}

let ready = null;

/** Awaits the one highlighter and keeps it, so the synchronous renderer can use it afterwards. */
export async function prepare(languages = []) {
    ready ??= await highlighter();

    for (const language of languages) {
        if (!language) continue;
        await ready.loadLanguage(language).catch(() => {});
    }

    return ready;
}

function highlightSync(source, language, options, lines = new Set(), classes = new Map()) {
    const instance = ready;
    if (!instance) return `<pre class="shiki"><code>${escapeHtml(source)}</code></pre>`;

    try {
        return instance.codeToHtml(source, {
            lang: language || "text",
            themes: {dark: options.dark ?? "github-dark-default", light: options.light ?? "github-light-default"},
            defaultColor: false,
            transformers: [{
                line(node, line) {
                    const names = [lines.has(line) ? "highlighted" : "", classes.get(line) ?? ""]
                        .filter(Boolean)
                        .join(" ");

                    if (names) node.properties.class = `line ${names}`;
                },
            }],
        });
    } catch {
        return `<pre class="shiki"><code>${escapeHtml(source)}</code></pre>`;
    }
}

/**
 * The page cut at its `##` and `###` headings, with the text under each one. The search dialog shows
 * a section at a time, which is what a reader is looking for more often than a whole page.
 */
export function sectionsOf(markdown) {
    const sections = [];
    let current = null;
    let fence = false;

    for (const line of markdown.split(/\r?\n/)) {
        if (/^\s*(```|~~~)/.test(line)) fence = !fence;

        const heading = fence ? null : /^(#{2,3})\s+(.+)$/.exec(line);
        if (heading) {
            if (current) sections.push(current);
            current = {title: heading[2].replace(/[*_`~[\]]/g, "").trim(), lines: []};
            continue;
        }

        // Text before the first heading belongs to the page, which has its own entry.
        if (current) current.lines.push(line);
    }

    if (current) sections.push(current);

    return sections.map((section) => ({
        title: section.title,
        text: plainText(section.lines.join("\n"), 0).trim(),
    }));
}

/**
 * Compiles one Markdown file: frontmatter, links, headings, code, the title and the description.
 * `known` is the set of page slugs, so a link to a page nobody defined fails the build.
 */
export async function compile({source, file, language, resolve, known, code, externalLinks}) {
    const fenced = [...source.matchAll(/^[ \t]*(?:```|~~~)[ \t]*([\w+#.-]+)/gm)].map((match) => match[1]);
    await prepare(fenced);

    const {data, body} = frontmatter(source);
    const title = data.title || firstHeading(body) || file.replace(/^.*[\\/]/, "").replace(/\.md$/i, "");
    const description = data.description || plainText(body, 180);
    const missing = [];

    const renderer = createRenderer({
        code,
        externalLinks,
        resolve: (target, options = {}) => {
            if (!target) return target;
            if (/^(https?:|mailto:|tel:|#|data:)/i.test(target)) return target;
            if (target.startsWith("/")) return resolve(target, options);

            const [path, hash] = target.split("#");
            if (!/\.md$/i.test(path)) return resolve(target, options);

            const slug = path.replace(/^\.\//, "").replace(/\.md$/i, "");
            if (!known.has(slug)) {
                missing.push(target);
                return target;
            }

            const url = `/${language}/docs/${slug}/`;
            return resolve(hash ? `${url}#${hash}` : url);
        },
    });

    const html = renderer.parse(body);

    if (missing.length > 0) {
        throw new Error(`${file} links to ${missing.map((entry) => `"${entry}"`).join(", ")}; ` +
            "no page with that slug is listed in config.mjs.");
    }

    // The renderer assigns the heading ids, so the sections take theirs in the same order.
    const sections = sectionsOf(body)
        .map((section, index) => ({id: renderer.headings[index]?.id ?? "", ...section}))
        .filter((section) => section.id && section.text);

    return {
        title,
        description,
        headings: renderer.headings,
        outline: data.outline === false ? [] : renderer.headings,
        lastUpdated: data.lastUpdated === false ? null : undefined,
        html,
        text: plainText(body, 1200),
        sections,
        frontmatter: data,
    };
}

