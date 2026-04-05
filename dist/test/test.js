"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const scanner_1 = require("../src/scanner");
const generator_1 = require("../src/generator");
console.log("\n🧪 Running smartreadme TypeScript tests...\n");
let passed = 0;
let failed = 0;
function test(label, fn) {
    try {
        fn();
        console.log(`  ✅ ${label}`);
        passed++;
    }
    catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.log(`  ❌ ${label}`);
        console.log(`     ${msg}`);
        failed++;
    }
}
function assert(condition, msg) {
    if (!condition)
        throw new Error(msg);
}
// ── Scanner tests ─────────────────────────────────────────────────────────────
const projectRoot = path_1.default.join(__dirname, "..");
const data = (0, scanner_1.scanProject)(projectRoot);
test("scanProject returns an object", () => {
    assert(typeof data === "object" && data !== null, "Expected object");
});
test("scanProject.name is a non-empty string", () => {
    assert(typeof data.name === "string" && data.name.length > 0, `name="${data.name}"`);
});
test("scanProject.version is a semver-like string", () => {
    assert(/^\d+\.\d+\.\d+/.test(data.version), `version="${data.version}"`);
});
test("scanProject.projectType is a valid type", () => {
    const validTypes = [
        "CLI Tool",
        "Backend API",
        "Node.js Library",
        "Full-Stack Web App",
        "Frontend Web App",
        "Desktop App",
        "Node.js Project",
    ];
    assert(validTypes.includes(data.projectType), `Got: ${data.projectType}`);
});
test("scanProject.scripts is a plain object", () => {
    assert(typeof data.scripts === "object" && !Array.isArray(data.scripts), "scripts is not an object");
});
test("scanProject.stack is an array", () => {
    assert(Array.isArray(data.stack), "stack is not an array");
});
test("scanProject.envInfo has a found boolean", () => {
    assert(typeof data.envInfo.found === "boolean", "envInfo.found not boolean");
});
test("scanProject.configs has all expected keys", () => {
    const keys = [
        "docker",
        "eslint",
        "prettier",
        "ci",
        "license",
        "contributing",
        "changelog",
    ];
    for (const k of keys) {
        assert(k in data.configs, `Missing configs.${k}`);
    }
});
// ── generateExampleValue tests ────────────────────────────────────────────────
test("masks DB_PASSWORD as secret", () => {
    assert((0, scanner_1.generateExampleValue)("DB_PASSWORD") === "your_secret_here", "wrong value");
});
test("masks OPENAI_API_KEY correctly", () => {
    assert((0, scanner_1.generateExampleValue)("OPENAI_API_KEY") === "your_api_key_here", "wrong value");
});
test("masks JWT_TOKEN correctly", () => {
    assert((0, scanner_1.generateExampleValue)("JWT_TOKEN") === "your_token_here", "wrong value");
});
test("masks PORT correctly", () => {
    assert((0, scanner_1.generateExampleValue)("PORT") === "3000", "wrong value");
});
test("masks DATABASE_URL with mongo placeholder", () => {
    const val = (0, scanner_1.generateExampleValue)("DATABASE_URL");
    assert(val.startsWith("mongodb://") || val.startsWith("postgresql://"), `Got: ${val}`);
});
test("masks REDIS_URL correctly", () => {
    const val = (0, scanner_1.generateExampleValue)("REDIS_URL");
    assert(val.startsWith("redis://"), `Got: ${val}`);
});
test("masks NODE_ENV correctly", () => {
    assert((0, scanner_1.generateExampleValue)("NODE_ENV") === "development", "wrong value");
});
// ── scanEnvFile tests ─────────────────────────────────────────────────────────
test("scanEnvFile returns found:false when no .env exists", () => {
    const result = (0, scanner_1.scanEnvFile)("/tmp/nonexistent-project-xyz");
    assert(result.found === false, `Expected found:false, got ${result.found}`);
});
// ── generateReadme tests ──────────────────────────────────────────────────────
const readme = (0, generator_1.generateReadme)(data);
test("generateReadme returns a non-empty string", () => {
    assert(typeof readme === "string" && readme.length > 100, "Too short or not a string");
});
test("README starts with a # heading", () => {
    assert(readme.startsWith("#"), "Does not start with #");
});
test("README contains About section", () => {
    assert(readme.includes("## 📋 About"), "Missing About section");
});
test("README contains Getting Started section", () => {
    assert(readme.includes("Getting Started"), "Missing Getting Started section");
});
test("README contains License section", () => {
    assert(readme.includes("## 📄 License"), "Missing License section");
});
test("README contains Contributing section", () => {
    assert(readme.includes("## 🤝 Contributing"), "Missing Contributing section");
});
test("README does not leak real env secrets", () => {
    assert(!readme.includes("sk-real"), "Leaked real env value");
    assert(!readme.includes("super_secret_key"), "Leaked real env value");
});
test("README has valid markdown heading structure", () => {
    var _a;
    const h2Count = ((_a = readme.match(/^## /gm)) !== null && _a !== void 0 ? _a : []).length;
    assert(h2Count >= 3, `Expected at least 3 h2 sections, got ${h2Count}`);
});
// ── Summary ───────────────────────────────────────────────────────────────────
console.log(`\n  ${passed} passed, ${failed} failed\n`);
if (failed > 0)
    process.exit(1);
//# sourceMappingURL=test.js.map