/** The line under every page: the licence note, the credits a project asked for, and its links. */
import React from "react";
import {useCopy, useSite} from "../app/context";

export function Footer() {
    const site = useSite();
    const copy = useCopy();
    const text = copy as unknown as Record<string, string | undefined>;
    const footer = copy.footer;
    const message = typeof footer === "string" ? footer : footer?.message;
    const copyright = typeof footer === "object" ? footer?.copyright : undefined;

    return (
        <footer className="pr-footer">
            {message && <p>{message}</p>}
            {copyright && <p className="pr-footer__copyright">{copyright}</p>}

            {site.credits && (
                <p>
                    {text.creditsBefore ?? ""}
                    <a href={site.credits.url} target="_blank" rel="noreferrer">
                        {text.creditsLink ?? site.credits.text ?? site.credits.url}
                    </a>
                    {text.creditsAfter ?? ""}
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
