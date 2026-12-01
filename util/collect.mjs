// A build-time helper for a page that lists files the repository already holds. It runs inside
// `config.mjs`, so the result travels to the browser as plain data and any page can render it:
//
//   import {collectFiles} from "@t2penbix99wcoxkv3a4g/pressroom/collect";
//
//   export default defineSite(() => ({
//       data: {
//           scripts: collectFiles({
//               directory: "files",
//               repository: "https://github.com/u/r",
//               branch: "main",
//               folder: "files",
//               scheme: "myapp://install?url=",
//           }),
//       },
//       pages: [{key: "scripts"}],
//   }));
import {existsSync, readFileSync, readdirSync} from "node:fs";
import {join, resolve} from "node:path";

/** The first comment line of a file is its one-line description. */
function describe(source, comment) {
    for (const line of source.split(/\r?\n/)) {
        const match = new RegExp(`^${comment}\\s+(.+)$`).exec(line);
        if (match) return match[1].trim();
    }

    return "";
}

/**
 * One entry per file in `directory`:
 *
 *   name         the file name
 *   description  its first comment line
 *   source       the raw address of the file in the repository
 *   install      the address that hands the file to the application, when `scheme` is set
 */
export function collectFiles({
    directory,
    extension = ".lua",
    comment = "--",
    repository = "",
    branch = "master",
    folder = "scripts",
    scheme = "",
}) {
    const path = resolve(directory);
    if (!existsSync(path)) return [];

    const owner = String(repository).replace(/^https:\/\/github\.com\//, "").replace(/\/$/, "");

    return readdirSync(path)
        .filter((name) => name.endsWith(extension))
        .sort()
        .map((name) => {
            const source = `https://raw.githubusercontent.com/${owner}/${branch}/${folder}/${name}`;

            return {
                name,
                description: describe(readFileSync(join(path, name), "utf8"), comment),
                source,
                install: scheme ? `${scheme}${encodeURIComponent(source)}` : source,
            };
        });
}
