/**
 * The glyphs the home page draws, in the order its copy lists the entries.
 *
 * Any component with a `size` prop works here; these are drawn inline so the demo needs no icon
 * library. A project that already has one (lucide, simple-icons) imports it instead.
 */
import React from "react";

const glyph = (...paths: string[]) => ({size = 16}: {size?: number}) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {paths.map((path) => <path d={path} key={path}/>)}
    </svg>
);

const RealUrls = glyph("M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1", "M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1");
const Prefetched = glyph("M13 2 4 14h6l-1 8 9-12h-6z");
const Previews = glyph("M3 5h18v14H3z", "m3 15 5-5 4 4 3-3 6 6", "M9 9h.01");
const Languages = glyph("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18", "M3 12h18", "M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18");

const Node = glyph("M12 2 21 7v10l-9 5-9-5V7z", "M9 9v6l3 2 3-2V9");
const Host = glyph("M6 18a4 4 0 0 1 0-8 5 5 0 0 1 9-2 4 4 0 0 1 3 10z");

export const icons = {
    features: [RealUrls, Prefetched, Previews, Languages],
    platforms: [Node, Host],
};
