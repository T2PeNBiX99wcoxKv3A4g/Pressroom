/** The newest release tag, read once in the browser so a release shows without a rebuild. */
import {useEffect, useState} from "react";
import {useSite} from "./context";

const PATTERN = /^\d+\.\d+/;

export function useVersion() {
    const site = useSite();
    const [version, setVersion] = useState<string | null>(null);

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
                const value = tag.replace(/^v/, "").trim();
                if (PATTERN.test(value)) setVersion(value);
            })
            .catch(() => {
                // Offline or rate limited: the badge simply stays hidden.
            });

        return () => controller.abort();
    }, [site.latestRelease, site.repository]);

    return version;
}
