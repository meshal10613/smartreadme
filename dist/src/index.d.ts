import { scanProject } from "./scanner";
import { generateReadme } from "./generator";
import type { ProjectData, RunOptions, RunResult } from "./types";
export type { ProjectData, RunOptions, RunResult };
export type { PackageJson, EnvInfo, DetectedConfigs, ProjectType, } from "./types";
export { scanProject, generateReadme };
export { generateExampleValue, detectStack, scanEnvFile } from "./scanner";
/**
 * Scan a project directory and return structured project data.
 * @param projectRoot - Root directory to scan (defaults to cwd)
 */
export declare function scan(projectRoot?: string): ProjectData;
/**
 * Generate README markdown string from project data.
 * @param data - Project data returned by scan()
 */
export declare function generate(data: ProjectData): string;
/**
 * Scan a project and write README.md to disk.
 * Backs up any existing README before overwriting.
 *
 * @param projectRoot - Root directory to scan (defaults to cwd)
 * @param options     - { output, overwrite }
 */
export declare function run(projectRoot?: string, options?: RunOptions): RunResult;
//# sourceMappingURL=index.d.ts.map