/** A route the project registered in its `theme/index.mjs`, such as a downloads or changelog page. */
import React from "react";
import {useCopy, useRouter} from "../app/context";
import {themeModule} from "../app/data";
import {NotFound} from "./NotFound";

export function CustomPage() {
    const {route} = useRouter();
    const copy = useCopy();
    const key = route.kind === "page" ? route.key : "";
    const Component = themeModule.pages?.[key];

    if (!Component) return <NotFound/>;

    const label = ((copy.nav ?? {}) as Record<string, string>)[key] ?? key;

    return (
        <div className="pr-page">
            <h1>{label}</h1>
            <Component language={route.kind === "page" ? route.language : ""}/>
        </div>
    );
}

