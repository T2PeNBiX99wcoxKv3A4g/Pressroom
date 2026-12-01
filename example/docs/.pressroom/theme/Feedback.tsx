/** A slot: the framework leaves a place at the end of every article, this fills it. */
import React from "react";
import {useSite} from "@t2penbix99wcoxkv3a4g/pressroom/client";

export default function Feedback({slug}: {language: string; slug: string}) {
    const site = useSite();
    const title = encodeURIComponent(`Page: ${slug}`);

    return (
        <aside className="pr-aside">
            Found a mistake on this page?{" "}
            <a href={`${site.repository}/issues/new?title=${title}`} target="_blank" rel="noreferrer">Open an issue</a>.
        </aside>
    );
}
