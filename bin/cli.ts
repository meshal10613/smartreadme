#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { scanProject } from "../src/scanner";
import { generateReadme } from "../src/generator";

// ── Arg parsing ───────────────────────────────────────────────────────────────

const args = process.argv.slice(2);

function getFlag(name: string): string | null {
    const idx = args.indexOf(name);
    if (idx !== -1 && idx + 1 < args.length) return args[idx + 1] ?? null;
    return null;
}

function hasFlag(...names: string[]): boolean {
    return names.some((n) => args.includes(n));
}

const flags = {
    help: hasFlag("--help", "-h"),
    version: hasFlag("--version", "-v"),
    output: getFlag("--output") ?? getFlag("-o") ?? "README.md",
    overwrite: hasFlag("--overwrite", "-f"),
    preview: hasFlag("--preview", "-p"),
    dir: getFlag("--dir") ?? process.cwd(),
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
    const pkgPath = path.join(__dirname, "..", "package.json");
    try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf-8")) as {
            version: string;
        };
        console.log(`smartreadme v${pkg.version}`);
    } catch {
        console.error("❌ Could not read version from package.json");
        process.exit(1);
    }
    process.exit(0);
}

// ── Main ──────────────────────────────────────────────────────────────────────

console.log("\n  📡 smartreadme — Scanning your project...\n");

const projectRoot = path.resolve(flags.dir);

if (!fs.existsSync(projectRoot)) {
    console.error(`  ❌ Directory not found: ${projectRoot}`);
    process.exit(1);
}

const data = scanProject(projectRoot);

console.log(`  ✅ Project : ${data.name} (${data.projectType})`);

if (data.stack.length > 0) {
    console.log(`  ✅ Stack   : ${data.stack.join(", ")}`);
}

if (data.envInfo.found) {
    console.log(
        `  ✅ Env file: ${data.envInfo.sourceFile ?? ".env"} (values replaced with examples)`,
    );
}

if (data.configs.docker) {
    console.log("  ✅ Docker config detected");
}

console.log("");

const markdown = generateReadme(data);

// Preview mode — just print, no file write
if (flags.preview) {
    console.log("─".repeat(60));
    console.log(markdown);
    console.log("─".repeat(60));
    console.log("\n  ℹ️  Preview mode — no file written.\n");
    process.exit(0);
}

const outPath = path.join(projectRoot, flags.output);

if (fs.existsSync(outPath) && !flags.overwrite) {
    const backup = outPath.replace(/\.md$/i, `.backup.${Date.now()}.md`);
    try {
        fs.renameSync(outPath, backup);
        console.log(`  📦 Existing README backed up to: ${path.basename(backup)}`);
    } catch (err) {
        console.error(`  ❌ Failed to backup existing README: ${err instanceof Error ? err.message : String(err)}`);
        process.exit(1);
    }
}

try {
    fs.writeFileSync(outPath, markdown, "utf-8");
} catch (err) {
    console.error(`  ❌ Failed to write README: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
}

console.log(`  ✨ README generated successfully → ${flags.output}`);
console.log("  📝 Don't forget to fill in the placeholder sections!\n");
