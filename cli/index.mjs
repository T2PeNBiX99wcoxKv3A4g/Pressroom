#!/usr/bin/env node
// The command line: `pressroom dev`, `pressroom build`, `pressroom preview`, `pressroom og`.

const [, , command = "dev", ...rest] = process.argv;

const flags = new Map();
const positional = [];

for (let index = 0; index < rest.length; index++) {
    const argument = rest[index];

    if (argument.startsWith("--")) {
        const [name, inline] = argument.slice(2).split("=");
        flags.set(name, inline ?? (rest[index + 1] && !rest[index + 1].startsWith("--") ? rest[++index] : "true"));
    } else {
        positional.push(argument);
    }
}

const {siteRootOf} = await import("../plugin/site.mjs");
const root = siteRootOf(positional[0] ?? process.cwd());
const options = {
    root,
    port: flags.has("port") ? Number(flags.get("port")) : undefined,
    host: flags.get("host") ?? undefined,
    outDir: flags.get("out-dir") ?? undefined,
};

try {
    if (command === "dev") {
        const {dev} = await import("./dev.mjs");
        await dev(options);
    } else if (command === "build") {
        const {build} = await import("./build.mjs");
        await build(options);
    } else if (command === "preview") {
        const {preview} = await import("./preview.mjs");
        await preview(options);
    } else if (command === "og") {
        const {og} = await import("./og.mjs");
        await og(options);
    } else {
        console.error(`Unknown command "${command}". Use dev, build, preview or og.`);
        process.exitCode = 1;
    }
} catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
}
