/** The outline of the page on screen, with the section being read marked as it goes by. */
import React, {useEffect, useState} from "react";
import {useCopy, useOutline} from "../app/context";

export function Outline() {
    const outline = useOutline();
    const copy = useCopy();
    const theme = (copy.theme ?? {}) as Record<string, string>;
    const [active, setActive] = useState("");

    useEffect(() => {
        if (outline.length === 0) return;

        const targets = outline
            .map((heading) => document.getElementById(heading.id))
            .filter((element): element is HTMLElement => element !== null);

        const observer = new IntersectionObserver((entries) => {
            const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

            if (visible[0]) setActive(visible[0].target.id);
        }, {rootMargin: "-80px 0px -70% 0px"});

        for (const target of targets) observer.observe(target);
        return () => observer.disconnect();
    }, [outline]);

    if (outline.length === 0) return null;

    return (
        <aside className="pr-outline">
            <p className="pr-outline__title">{theme.outline ?? "On this page"}</p>
            <ul>
                {outline.map((heading) => (
                    <li key={heading.id}
                        className={heading.depth > 2 ? "pr-outline__item is-nested" : "pr-outline__item"}>
                        <a className={active === heading.id ? "is-active" : undefined}
                           href={`#${heading.id}`}>{heading.text}</a>
                    </li>
                ))}
            </ul>
        </aside>
    );
}
