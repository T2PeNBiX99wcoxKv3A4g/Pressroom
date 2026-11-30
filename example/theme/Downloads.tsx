/** A page that is a component, not Markdown: the demo of `theme.mjs`. */
import React from "react";
import {useCopy, useSite} from "@t2penbix99wcoxkv3a4g/pressroom/client";

export default function Downloads() {
    const site = useSite();
    const copy = useCopy();
    const page = (copy.downloads ?? {}) as Record<string, string>;

    const entries = [
        {name: "npm", command: "npm install @t2penbix99wcoxkv3a4g/pressroom"},
        {name: "Git", command: `git clone ${site.repository}.git`},
    ];

    return (
        <>
            <p>{page.intro ?? "Two ways to get the framework."}</p>
            <div className="pr-grid">
                {entries.map((entry) => (
                    <article className="pr-card" key={entry.name}>
                        <h3>{entry.name}</h3>
                        <p><code>{entry.command}</code></p>
                    </article>
                ))}
            </div>
            <p>
                <a href={site.releases} target="_blank" rel="noreferrer">{page.releases ?? "Releases"}</a>
            </p>
        </>
    );
}
