/** The newest release tag: the build's value first, checked again in the browser without a rebuild. */
import {useEffect, useState} from "react";
import {useSite} from "./context";

const PATTERN = /^\d+\.\d+/;

function parseVersion(tag: string) {
    const value = tag.replace(/^v/, "").trim();
    return PATTERN.test(value) ? value : null;
}

export function useVersion() {
    const site = useSite();
    const [version, setVersion] = useState<string | null>(() => parseVersion(site.version ?? ""));

    useEffect(() => {
        const repository = site.repository.replace(/\/$/, "");
        if (!repository) return;

        const endpoint = site.latestRelease
            || `${repository.replace("https://github.com", "https://api.github.com/repos")}/releases/latest`;
        const controller = new AbortController();

        fetch(endpoint, {
            cache: "no-store",
            headers: {Accept: "application/vnd.github+json"},
            signal: controller.signal
        })
            .then(async (response) => (response.ok ? ((await response.json()) as {
                tag_name?: string
            }).tag_name ?? "" : ""))
            .then((tag) => {
                const value = parseVersion(tag);
                if (value) setVersion(value);
            })
            .catch(() => {
                // Offline or rate limited: the version the build shipped stays on screen.
            });

        return () => controller.abort();
    }, [site.latestRelease, site.repository]);

    return version;
}
