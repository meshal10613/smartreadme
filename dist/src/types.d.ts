export interface PackageJson {
    name?: string;
    version?: string;
    description?: string;
    main?: string;
    bin?: string | Record<string, string>;
    scripts?: Record<string, string>;
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
    peerDependencies?: Record<string, string>;
    keywords?: string[];
    author?: string | {
        name: string;
        email?: string;
        url?: string;
    };
    license?: string;
    repository?: string | {
        type: string;
        url: string;
    };
    homepage?: string;
    private?: boolean;
}
export interface EnvInfo {
    found: boolean;
    content?: string;
    sourceFile?: string;
}
export interface DetectedConfigs {
    docker: boolean;
    eslint: boolean;
    prettier: boolean;
    ci: boolean;
    license: boolean;
    contributing: boolean;
    changelog: boolean;
}
export type ProjectType = "CLI Tool" | "Backend API" | "Node.js Library" | "Full-Stack Web App" | "Frontend Web App" | "Desktop App" | "Node.js Project";
export interface ProjectData {
    name: string;
    version: string;
    description: string | null;
    projectType: ProjectType;
    stack: string[];
    scripts: Record<string, string>;
    envInfo: EnvInfo;
    configs: DetectedConfigs;
    pkg: PackageJson | null;
    author: string | {
        name: string;
        email?: string;
        url?: string;
    } | null;
    license: string;
    repository: string | null;
    homepage: string | null;
    keywords: string[];
}
export interface RunOptions {
    output?: string;
    overwrite?: boolean;
}
export interface RunResult {
    outPath: string;
    data: ProjectData;
    markdown: string;
}
//# sourceMappingURL=types.d.ts.map