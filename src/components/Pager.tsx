/** The end of a page: when it changed, how to fix it, and the two pages either side. */
import React from "react";
import {useCopy, useDoc, useLanguage, useSite} from "../app/context";
import {docPath, neighbours as findNeighbours, withBase} from "../app/router";
import {ArrowIcon, ExternalIcon} from "./icons";
import {Link} from "./Link";

export function Pager() {
    const site = useSite();
    const copy = useCopy();
    const page = useDoc();
    const {language} = useLanguage();
    const theme = (copy.theme ?? {}) as Record<string, string>;

    if (!page) return null;

    const {previous, next} = findNeighbours(language, page.section, page.slug);
    const edit = site.editLink?.pattern.replace(":path", page.path ?? `docs/${language}/${page.slug}.md`);
    const feedback = site.feedback;
    const issue = feedback && (typeof feedback === "object" && feedback.url
        ? feedback.url
        : `${site.repository}/issues/new?title=${encodeURIComponent(`Page: ${page.title}`)}`);

    return (
        <footer className="pr-pager">
            {/* The neighbours come first, right under the article, as VitePress lays them out. */}
            <div className="pr-pager__links">
                {previous ? (
                    <Link className="pr-pager__link pr-pager__link--previous"
                          href={withBase(docPath(language, previous.section, previous.slug))}>
                        <span>{theme.previous ?? "Previous"}</span>
                        <strong><ArrowIcon direction="left"/>{previous.title}</strong>
                    </Link>
                ) : <span/>}

                {next && (
                    <Link className="pr-pager__link pr-pager__link--next" href={withBase(docPath(language, next.section, next.slug))}>
                        <span>{theme.next ?? "Next"}</span>
                        <strong>{next.title}<ArrowIcon/></strong>
                    </Link>
                )}
            </div>

            {(page.lastUpdated || edit || issue) && (
                <div className="pr-pager__meta">
                    {page.lastUpdated && <span>{theme.lastUpdated ?? "Last updated"} {page.lastUpdated}</span>}
                    {edit && (
                        <a href={edit} target="_blank" rel="noreferrer">
                            {site.editLink?.text ?? theme.editLink ?? "Edit this page"}<ExternalIcon/>
                        </a>
                    )}
                    {issue && (
                        <a href={issue} target="_blank" rel="noreferrer">
                            {typeof feedback === "object" && feedback.label
                                ? feedback.label
                                : theme.feedback ?? "Found a mistake? Open an issue"}
                        </a>
                    )}
                </div>
            )}
        </footer>
    );
}
