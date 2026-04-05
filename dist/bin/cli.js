#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a, _b, _c, _d;
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const scanner_1 = require("../src/scanner");
const generator_1 = require("../src/generator");
// ── Arg parsing ───────────────────────────────────────────────────────────────
const args = process.argv.slice(2);
function getFlag(name) {
    var _a;
    const idx = args.indexOf(name);
    if (idx !== -1 && idx + 1 < args.length)
        return (_a = args[idx + 1]) !== null && _a !== void 0 ? _a : null;
    return null;
}
function hasFlag(...names) {
    return names.some((n) => args.includes(n));
}
const flags = {
    help: hasFlag("--help", "-h"),
    version: hasFlag("--version", "-v"),
    output: (_b = (_a = getFlag("--output")) !== null && _a !== void 0 ? _a : getFlag("-o")) !== null && _b !== void 0 ? _b : "README.md",
    overwrite: hasFlag("--overwrite", "-f"),
    preview: hasFlag("--preview", "-p"),
    dir: (_c = getFlag("--dir")) !== null && _c !== void 0 ? _c : process.cwd(),
};
// ── Help ──────────────────────────────────────────────────────────────────────
if (flags.help) {
    console.log(`
  ┌─────────────────────────────────────────┐
  │        smartreadme  📄                   │
  │   Generate professional README files    │
  └─────────────────────────────────────────┘

  Usage:
    smartreadme [options]

  Options:
    -h, --help          Show this help message
    -v, --version       Show version number
    -o, --output FILE   Output file name (default: README.md)
    -f, --overwrite     Overwrite existing README without backup
    -p, --preview       Print README to terminal, no file written
    --dir PATH          Target project directory (default: cwd)

  Examples:
    smartreadme
    smartreadme --output DOCS.md
    smartreadme --dir ./my-project --overwrite
    smartreadme --preview
`);
    process.exit(0);
}
// ── Version ───────────────────────────────────────────────────────────────────
if (flags.version) {
    // Walk up from dist/bin/ to find package.json
    const pkgPath = path_1.default.join(__dirname, "..", "package.json");
    try {
        const pkg = JSON.parse(fs_1.default.readFileSync(pkgPath, "utf-8"));
        console.log(`smartreadme v${pkg.version}`);
    }
    catch {
        console.error("❌ Could not read version from package.json");
        process.exit(1);
    }
    process.exit(0);
}
// ── Main ──────────────────────────────────────────────────────────────────────
console.log("\n  📡 smartreadme — Scanning your project...\n");
const projectRoot = path_1.default.resolve(flags.dir);
if (!fs_1.default.existsSync(projectRoot)) {
    console.error(`  ❌ Directory not found: ${projectRoot}`);
    process.exit(1);
}
const data = (0, scanner_1.scanProject)(projectRoot);
console.log(`  ✅ Project : ${data.name} (${data.projectType})`);
if (data.stack.length > 0) {
    console.log(`  ✅ Stack   : ${data.stack.join(", ")}`);
}
if (data.envInfo.found) {
    console.log(`  ✅ Env file: ${(_d = data.envInfo.sourceFile) !== null && _d !== void 0 ? _d : ".env"} (values replaced with examples)`);
}
if (data.configs.docker) {
    console.log("  ✅ Docker config detected");
}
console.log("");
const markdown = (0, generator_1.generateReadme)(data);
// Preview mode — just print, no file write
if (flags.preview) {
    console.log("─".repeat(60));
    console.log(markdown);
    console.log("─".repeat(60));
    console.log("\n  ℹ️  Preview mode — no file written.\n");
    process.exit(0);
}
const outPath = path_1.default.join(projectRoot, flags.output);
if (fs_1.default.existsSync(outPath) && !flags.overwrite) {
    const backup = outPath.replace(/\.md$/i, `.backup.${Date.now()}.md`);
    try {
        fs_1.default.renameSync(outPath, backup);
        console.log(`  📦 Existing README backed up to: ${path_1.default.basename(backup)}`);
    }
    catch (err) {
        console.error(`  ❌ Failed to backup existing README: ${err instanceof Error ? err.message : String(err)}`);
        process.exit(1);
    }
}
try {
    fs_1.default.writeFileSync(outPath, markdown, "utf-8");
}
catch (err) {
    console.error(`  ❌ Failed to write README: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
}
console.log(`  ✨ README generated successfully → ${flags.output}`);
console.log("  📝 Don't forget to fill in the placeholder sections!\n");
//# sourceMappingURL=cli.js.map