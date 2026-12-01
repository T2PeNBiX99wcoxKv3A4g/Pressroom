/** A slot: the framework leaves a place at the end of every article, this fills it. */
import React, {useState} from "react";
import {useSite} from "@t2penbix99wcoxkv3a4g/pressroom/client";

const KEY = "pressroom.feedback.hidden";

export default function Feedback({slug}: {language: string; slug: string}) {
    const site = useSite();
    const [hidden, setHidden] = useState(() => {
        try {
            return window.localStorage.getItem(KEY) === "1";
        } catch {
            return false;
        }
    });

    if (hidden) return null;

    const title = encodeURIComponent(`Page: ${slug}`);

    return (
        <aside className="pr-aside pr-aside--feedback">
            <p>
                Found a mistake on this page?{" "}
                <a href={`${site.repository}/issues/new?title=${title}`} target="_blank" rel="noreferrer">Open an issue</a>.
            </p>
            <button
                className="pr-aside__close"
                type="button"
                aria-label="Hide this"
                onClick={() => {
                    setHidden(true);

                    try {
                        window.localStorage.setItem(KEY, "1");
                    } catch {
                        // A browser that refuses storage still gets the hint out of the way.
                    }
                }}
            >
                ×
            </button>
        </aside>
    );
}
