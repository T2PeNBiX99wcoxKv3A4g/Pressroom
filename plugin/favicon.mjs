// The tab icon: a project almost always has one, and a site without a favicon looks unfinished. The
// build writes `favicon.svg`, a 32px PNG and a 180px touch icon from the project's own mark, so the
// head never points at a file nobody made.
import {existsSync, readFileSync, writeFileSync} from "node:fs";
import {join} from "node:path";

/** What the head links to; the build guarantees all three exist. */
export const faviconFiles = ["favicon.svg", "favicon.png", "apple-touch-icon.png"];

let sharpModule;

async function loadSharp() {
    if (sharpModule !== undefined) return sharpModule;

    try {
        sharpModule = (await import("sharp")).default;
    } catch {
        sharpModule = null;
    }

    return sharpModule;
}

const escapeXml = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** A mark for a project that has no picture at all: its initial on the theme's accent. */
function initialSvg(site) {
    const letter = [...site.name.trim()][0] ?? "P";
    const {accent, accentStrong, dark} = site.theme;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${escapeXml(accent)}"/><stop offset="1" stop-color="${escapeXml(accentStrong)}"/>
  </linearGradient></defs>
  <rect width="64" height="64" rx="14" fill="url(#g)"/>
  <text x="32" y="43" text-anchor="middle" font-family="Segoe UI, Noto Sans, sans-serif" font-size="34" font-weight="700" fill="${escapeXml(dark.background)}">${escapeXml(letter)}</text>
</svg>
`;
}

/** The SVG the site already has, or a drawn one. */
export function faviconSvg(site, publicDir) {
    const candidates = [
        site.favicon,
        site.icon,
        "./favicon.svg",
        "./icon.svg",
    ].filter((value) => value && !/^https?:/i.test(value));

    for (const candidate of candidates) {
        const file = join(publicDir, candidate.replace(/^\.?\//, ""));
        if (existsSync(file) && file.toLowerCase().endsWith(".svg")) return readFileSync(file, "utf8");
    }

    return initialSvg(site);
}

/** The three files, as buffers, so both the build and the dev server can hand them out. */
export async function faviconAssets({site, publicDir}) {
    const svg = faviconSvg(site, publicDir);
    const sharp = await loadSharp();
    const assets = new Map([["favicon.svg", Buffer.from(svg)]]);

    if (!sharp) return assets;

    const png = (size) => sharp(Buffer.from(svg), {density: 384})
        .resize(size, size, {fit: "contain", background: {r: 0, g: 0, b: 0, alpha: 0}})
        .png({compressionLevel: 9})
        .toBuffer();

    assets.set("favicon.png", await png(32));
    assets.set("apple-touch-icon.png", await png(180));

    return assets;
}

/** Writes the three files into the built site. */
export async function writeFavicons({site, publicDir, outDir}) {
    const assets = await faviconAssets({site, publicDir});

    for (const [name, data] of assets) writeFileSync(join(outDir, name), data);

    return [...assets.keys()];
}
