import fs from "fs";
import path from "path";
import { scanProject } from "./scanner";
import { generateReadme } from "./generator";
import type { ProjectData, RunOptions, RunResult } from "./types";

export type { ProjectData, RunOptions, RunResult };
export type {
    PackageJson,
    EnvInfo,
    DetectedConfigs,
    ProjectType,
} from "./types";
export { scanProject, generateReadme };
export { generateExampleValue, detectStack, scanEnvFile } from "./scanner";

/**
 * Scan a project directory and return structured project data.
 * @param projectRoot - Root directory to scan (defaults to cwd)
 */
export function scan(projectRoot: string = process.cwd()): ProjectData {
    return scanProject(projectRoot);
}

/**
 * Generate README markdown string from project data.
 * @param data - Project data returned by scan()
 */
export function generate(data: ProjectData): string {
    return generateReadme(data);
}

/**
 * Scan a project and write README.md to disk.
 * Backs up any existing README before overwriting.
 *
 * @param projectRoot - Root directory to scan (defaults to cwd)
 * @param options     - { output, overwrite }
 */
export function run(
    projectRoot: string = process.cwd(),
    options: RunOptions = {},
): RunResult {
    const { output = "README.md", overwrite = false } = options;

    const data = scan(projectRoot);
    const markdown = generate(data);
    const outPath = path.join(projectRoot, output);

    if (fs.existsSync(outPath) && !overwrite) {
        const ts = Date.now();
        const backup = outPath.replace(/\.md$/i, `.backup.${ts}.md`);
        fs.renameSync(outPath, backup);
        console.log(
            `📦 Existing README backed up to: ${path.basename(backup)}`,
        );
    }

    fs.writeFileSync(outPath, markdown, "utf-8");
    return { outPath, data, markdown };
}
