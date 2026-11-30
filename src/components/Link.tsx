/** The site's own link: it prefetches on hover, and a click swaps the page instead of reloading. */
import React from "react";
import {useRouter} from "../app/context";

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
    href: string;
    children: React.ReactNode;
}

export function Link({href, children, onClick, onMouseEnter, onFocus, ...rest}: LinkProps) {
    const {navigate, prefetch} = useRouter();

    return (
        <a
            href={href}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented) return;
                if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                if (rest.target === "_blank" || rest.download !== undefined) return;

                event.preventDefault();
                navigate(href);
            }}
            onMouseEnter={(event) => {
                onMouseEnter?.(event);
                prefetch(href);
            }}
            onFocus={(event) => {
                onFocus?.(event);
                prefetch(href);
            }}
            {...rest}
        >
            {children}
        </a>
    );
}
