import type { PackageJson, EnvInfo, DetectedConfigs, ProjectType, ProjectData } from "./types";
/**
 * Reads and parses package.json from the target project root.
 */
export declare function readPackageJson(projectRoot: string): PackageJson | null;
/**
 * Detects the tech stack / frameworks used based on package.json dependencies.
 */
export declare function detectStack(pkg: PackageJson | null): string[];
/**
 * Generate a safe example value based on the env key name.
 */
export declare function generateExampleValue(key: string): string;
/**
 * Scans .env / .env.example and returns safe example env vars.
 */
export declare function scanEnvFile(projectRoot: string): EnvInfo;
/**
 * Detect the broad project type from package.json structure.
 * Note: projectRoot param kept for future use (e.g. checking file structure).
 */
export declare function detectProjectType(_projectRoot: string, pkg: PackageJson | null): ProjectType;
/**
 * Extract non-internal scripts from package.json.
 */
export declare function extractScripts(pkg: PackageJson | null): Record<string, string>;
/**
 * Detect which config files exist in the project root.
 */
export declare function detectConfigs(projectRoot: string): DetectedConfigs;
/**
 * Resolve the repository URL from various package.json repository formats.
 */
export declare function resolveRepository(repository: PackageJson["repository"]): string | null;
/**
 * Main scanner — aggregates all project information.
 */
export declare function scanProject(projectRoot?: string): ProjectData;
//# sourceMappingURL=scanner.d.ts.map