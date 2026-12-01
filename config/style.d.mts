/** The generated colour variables, for TypeScript. */
export interface ThemeTokens {
    accent: string;
    accentStrong: string;
    radius: number;
    width: number;
    sidebar: number;
    font: string;
    fontMono: string;
    dark: Record<string, string>;
    light: Record<string, string>;
}

export function themeStyle(theme: ThemeTokens): string;
