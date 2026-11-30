/** What a reader sees for an address that has no page. */
import React from "react";
import {useCopy, useLanguage} from "../app/context";
import {homePath, withBase} from "../app/router";
import {Link} from "../components/Link";

export function NotFound() {
    const copy = useCopy();
    const {language} = useLanguage();
    const theme = (copy.theme ?? {}) as Record<string, string>;

    return (
        <div className="pr-not-found">
            <p className="pr-not-found__code">404</p>
            <h1>{theme.notFound ?? "This page does not exist."}</h1>
            <Link className="pr-button pr-button--primary" href={withBase(homePath(language))}>
                {theme.backHome ?? "Back to the start"}
            </Link>
        </div>
    );
}
