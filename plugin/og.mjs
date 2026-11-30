// Preview images: the picture a chat app, a search result or a social card shows for a link. Every
// page gets its own, drawn from the site's own theme, so a shared documentation page is recognisable
// and not one generic banner repeated everywhere.
import {createHash} from "node:crypto";
import {copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {dirname, join} from "node:path";

/** Where a route's picture lives in the built site, relative to the site root. */
export function previewPath(route) {
    if (route.kind === "home") return `og/${route.language}/home.png`;
    if (route.kind === "doc") return `og/${route.language}/docs/${route.slug}.png`;

    return `og/${route.language}/${route.key}.png`;
}

/** The address the meta tags point at, without the leading slash. */
export function previewUrl(site, route) {
    if (site.og.image) return /^https?:\/\//i.test(site.og.image)
        ? site.og.image
        : `${site.base}${site.og.image.replace(/^\.?\//, "")}`;

    return `${site.base}${previewPath(route)}`;
}

const escapeXml = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** Rough width of one character, good enough to wrap a headline the way a person would. */
function charWidth(character) {
    if (/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/.test(character)) return 1;
    if (/[A-Z0-9]/.test(character)) return 0.62;
    if (/[a-z]/.test(character)) return 0.52;
    if (character === " ") return 0.28;
    return 0.38;
}

function measure(text, size) {
    return [...text].reduce((sum, character) => sum + charWidth(character) * size, 0);
}

/** Breaks a headline into at most `maxLines` lines that fit `maxWidth`, ending the last with an ellipsis. */
export function wrapText(text, maxWidth, size, maxLines = 3) {
    const units = String(text).match(/[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]|[^\s\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]+|\s+/g) ?? [];
    const lines = [];
    let line = "";

    for (const unit of units) {
        if (line === "" || measure(line + unit, size) <= maxWidth) {
            line += unit;
            continue;
        }

        lines.push(line.trimEnd());
        line = unit.trimStart();

        if (lines.length === maxLines) {
            line = "";
            break;
        }
    }

    if (line.trim()) lines.push(line.trimEnd());

    const result = lines.slice(0, maxLines);
    if (result.length === maxLines && measure(result[result.length - 1], size) > maxWidth) {
        const last = result[result.length - 1];
        while (last.length > 1 && measure(`${last}…`, size) > maxWidth) {
            result[result.length - 1] = last.slice(0, -1);
        }
        result[result.length - 1] += "…";
    }

    return result;
}

/** The site's own icon, inlined so the picture needs no network and no separate file. */
function iconMarkup(site, publicDir) {
    const icon = site.icon;
    if (!icon || /^https?:/i.test(icon)) return "";

    const file = join(publicDir, icon.replace(/^\.?\//, ""));
    if (!existsSync(file)) return "";

    const data = readFileSync(file);
    const type = file.endsWith(".svg") ? "image/svg+xml" : file.endsWith(".png") ? "image/png" : "image/jpeg";

    // Occupies the top-left corner; `preserveAspectRatio` keeps a non-square mark centred in the slot.
    return `<image href="data:${type};base64,${data.toString("base64")}" x="72" y="64" width="88" height="88" ` +
        `preserveAspectRatio="xMidYMid meet"/>`;
}

/**
 * The default picture: the theme colours, the site name, the page title and the address. Every value
 * comes from the site, so no two projects look the same.
 */
export function defaultTemplate({site, language, label, title, description, route}) {
    const {dark} = site.theme;
    const accent = site.theme.accent;
    const titleLines = wrapText(title, 940, 62, 3);
    const descriptionLines = wrapText(description, 900, 28, 2);
    const nameY = 108;
    const titleTop = 240;

    const titleMarkup = titleLines
        .map((line, index) => `<text x="72" y="${titleTop + index * 76}" font-family="Segoe UI, Noto Sans, sans-serif" ` +
            `font-size="62" font-weight="700" fill="${escapeXml(dark.textPrimary)}">${escapeXml(line)}</text>`)
        .join("");

    const descriptionMarkup = descriptionLines
        .map((line, index) => `<text x="72" y="${titleTop + titleLines.length * 76 + 34 + index * 40}" ` +
            `font-family="Segoe UI, Noto Sans, sans-serif" font-size="28" fill="${escapeXml(dark.textSecondary)}">` +
            `${escapeXml(line)}</text>`)
        .join("");

    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <radialGradient id="glow" cx="18%" cy="0%" r="80%">
      <stop offset="0%" stop-color="${escapeXml(accent)}" stop-opacity="0.42"/>
      <stop offset="60%" stop-color="${escapeXml(accent)}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="96%" cy="92%" r="70%">
      <stop offset="0%" stop-color="${escapeXml(site.theme.accentStrong)}" stop-opacity="0.28"/>
      <stop offset="70%" stop-color="${escapeXml(site.theme.accentStrong)}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="${escapeXml(dark.background)}"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>
  <rect x="0" y="0" width="1200" height="6" fill="${escapeXml(accent)}"/>
  ${iconMarkup(site, route.publicDir)}
  <text x="${site.icon ? 186 : 72}" y="${nameY}" font-family="Segoe UI, Noto Sans, sans-serif" font-size="34" ` +
        `font-weight="700" fill="${escapeXml(accent)}">${escapeXml(site.name)}</text>
  <text x="1128" y="${nameY}" text-anchor="end" font-family="Segoe UI, Noto Sans, sans-serif" font-size="24" ` +
        `fill="${escapeXml(dark.textMuted)}">${escapeXml(label)}</text>
  ${titleMarkup}
  ${descriptionMarkup}
  <text x="72" y="578" font-family="Consolas, Noto Sans, monospace" font-size="22" ` +
        `fill="${escapeXml(dark.textMuted)}">${escapeXml(route.display)}</text>
</svg>`;
}

/**
 * Draws one page's picture. The result is cached by content, so a rebuild that changes one page
 * redraws one picture and leaves the rest alone.
 */
export async function renderPreview({ctx, route, outDir, cacheDir}) {
    const site = ctx.site;
    if (!site.og.enabled) return null;

    const language = ctx.languages.find((entry) => entry.id === route.language) ?? {id: route.language, label: route.language};
    const page = route.kind === "doc"
        ? ctx.pages[route.language]?.find((entry) => entry.slug === route.slug)
        : null;
    const title = route.kind === "home" ? site.name : route.title ?? page?.title ?? route.slug ?? route.key;
    const description = route.description ?? page?.description ?? site.description ?? site.tagline;
    const template = site.og.template ?? defaultTemplate;

    const input = {
        site,
        language: language.id,
        label: language.label,
        title,
        description,
        route: {
            ...route,
            display: `${site.url.replace(/\/$/, "")}${route.path}`,
            publicDir: route.publicDir,
        },
    };

    const svg = typeof template === "function" ? await template(input) : defaultTemplate(input);
    if (!svg) return null;

    const key = createHash("sha1").update(svg).digest("hex").slice(0, 16);
    const cached = join(cacheDir, `${key}.png`);
    const target = join(outDir, previewPath(route));

    if (!existsSync(cached)) {
        const sharp = await loadSharp();
        if (!sharp) return null;

        mkdirSync(cacheDir, {recursive: true});
        await sharp(Buffer.from(svg)).resize(1200, 630, {fit: "cover"}).png({compressionLevel: 9}).toFile(cached);
    }

    mkdirSync(dirname(target), {recursive: true});
    copyFileSync(cached, target);

    return previewPath(route);
}

let sharpModule;

/** sharp is only needed for pictures; a site without them still builds when it cannot be loaded. */
async function loadSharp() {
    if (sharpModule !== undefined) return sharpModule;

    try {
        sharpModule = (await import("sharp")).default;
    } catch {
        sharpModule = null;
        console.warn("pressroom: sharp is not installed, so preview images are skipped.");
    }

    return sharpModule;
}

/** Writes `og.png` at the site root, for the redirect page and anything that still asks for it. */
export function copyPreview(source, outDir) {
    const from = join(outDir, source);
    if (existsSync(from)) copyFileSync(from, join(outDir, "og.png"));
}

/** A template can be a plain string too, useful for a project with its own artwork. */
export function staticTemplate(svg) {
    return () => svg;
}

/** Used by `pressroom og`, which only redraws the pictures of a finished build. */
export async function writePreviewSvg(path, svg) {
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, svg, "utf8");
}
