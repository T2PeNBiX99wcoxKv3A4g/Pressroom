/** The build-time file collector, for TypeScript configs. */
export interface CollectOptions {
    directory: string;
    extension?: string;
    comment?: string;
    repository?: string;
    branch?: string;
    folder?: string;
    scheme?: string;
}

export interface CollectedFile {
    name: string;
    description: string;
    source: string;
    install: string;
}

export function collectFiles(options: CollectOptions): CollectedFile[];
