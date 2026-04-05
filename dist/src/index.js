"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanEnvFile = exports.detectStack = exports.generateExampleValue = exports.generateReadme = exports.scanProject = void 0;
exports.scan = scan;
exports.generate = generate;
exports.run = run;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const scanner_1 = require("./scanner");
Object.defineProperty(exports, "scanProject", { enumerable: true, get: function () { return scanner_1.scanProject; } });
const generator_1 = require("./generator");
Object.defineProperty(exports, "generateReadme", { enumerable: true, get: function () { return generator_1.generateReadme; } });
var scanner_2 = require("./scanner");
Object.defineProperty(exports, "generateExampleValue", { enumerable: true, get: function () { return scanner_2.generateExampleValue; } });
Object.defineProperty(exports, "detectStack", { enumerable: true, get: function () { return scanner_2.detectStack; } });
Object.defineProperty(exports, "scanEnvFile", { enumerable: true, get: function () { return scanner_2.scanEnvFile; } });
/**
 * Scan a project directory and return structured project data.
 * @param projectRoot - Root directory to scan (defaults to cwd)
 */
function scan(projectRoot = process.cwd()) {
    return (0, scanner_1.scanProject)(projectRoot);
}
/**
 * Generate README markdown string from project data.
 * @param data - Project data returned by scan()
 */
function generate(data) {
    return (0, generator_1.generateReadme)(data);
}
/**
 * Scan a project and write README.md to disk.
 * Backs up any existing README before overwriting.
 *
 * @param projectRoot - Root directory to scan (defaults to cwd)
 * @param options     - { output, overwrite }
 */
function run(projectRoot = process.cwd(), options = {}) {
    const { output = "README.md", overwrite = false } = options;
    const data = scan(projectRoot);
    const markdown = generate(data);
    const outPath = path_1.default.join(projectRoot, output);
    if (fs_1.default.existsSync(outPath) && !overwrite) {
        const ts = Date.now();
        const backup = outPath.replace(/\.md$/i, `.backup.${ts}.md`);
        fs_1.default.renameSync(outPath, backup);
        console.log(`📦 Existing README backed up to: ${path_1.default.basename(backup)}`);
    }
    fs_1.default.writeFileSync(outPath, markdown, "utf-8");
    return { outPath, data, markdown };
}
//# sourceMappingURL=index.js.map