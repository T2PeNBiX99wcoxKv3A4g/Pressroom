/** The line under every page: the licence note, the credits a project asked for, and its links. */
import React from "react";
import {useCopy, useSite} from "../app/context";

export function Footer() {
    const site = useSite();
    const copy = useCopy();

    return (
        <footer className="pr-footer">
            {copy.footer && <p>{copy.footer}</p>}

            {site.credits && (
                <p>
                    <a href={site.credits.url} target="_blank"
                       rel="noreferrer">{site.credits.text ?? site.credits.url}</a>
                </p>
            )}

            {site.socialLinks.length > 0 && (
                <p className="pr-footer__links">
                    {site.socialLinks.map((entry) => (
                        <a href={entry.href} key={entry.href} target="_blank" rel="noreferrer">{entry.label}</a>
                    ))}
                </p>
            )}
        </footer>
    );
}
