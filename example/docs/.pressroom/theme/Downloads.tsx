/** A page that is a component, not Markdown: the demo of `theme/index.mjs` and `data`. */
import React from "react";
import {useCopy, useSite, useSiteData} from "@t2penbix99wcoxkv3a4g/pressroom/client";

interface Entry {
    name: string;
    command: string;
    href: string;
}

export default function Downloads() {
    const site = useSite();
    const copy = useCopy();
    const page = (copy.downloads ?? {}) as Record<string, string>;

    // Whatever `config.mjs` put under `data.downloads` arrives here as it was written.
    const entries = useSiteData<Entry[]>("downloads") ?? [];

    return (
        <>
            <p>{page.intro ?? "Two ways to get the framework."}</p>
            <div className="pr-grid">
                {entries.map((entry) => (
                    <article className="pr-card" key={entry.name}>
                        <h3>{entry.name}</h3>
                        <p>
                            <a href={entry.href}><code>{entry.command}</code></a>
                        </p>
                    </article>
                ))}
            </div>
            <p>
                <a href={site.releases} target="_blank" rel="noreferrer">{page.releases ?? "Releases"}</a>
            </p>
        </>
    );
}
