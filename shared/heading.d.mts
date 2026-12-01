/** A heading id that survives CJK, spaces and punctuation. */
export function slugify(text: string): string;

/** The words of a heading without its Markdown; a link keeps its text and drops its address. */
export function headingText(markdown: string): string;
