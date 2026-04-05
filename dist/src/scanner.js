"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.readPackageJson = readPackageJson;
exports.detectStack = detectStack;
exports.generateExampleValue = generateExampleValue;
exports.scanEnvFile = scanEnvFile;
exports.detectProjectType = detectProjectType;
exports.extractScripts = extractScripts;
exports.detectConfigs = detectConfigs;
exports.resolveRepository = resolveRepository;
exports.scanProject = scanProject;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
/**
 * Reads and parses package.json from the target project root.
 */
function readPackageJson(projectRoot) {
    const pkgPath = path_1.default.join(projectRoot, "package.json");
    if (!fs_1.default.existsSync(pkgPath))
        return null;
    try {
        return JSON.parse(fs_1.default.readFileSync(pkgPath, "utf-8"));
    }
    catch {
        return null;
    }
}
const STACK_MAP = {
    React: ["react"],
    Vue: ["vue"],
    Angular: ["@angular/core"],
    "Next.js": ["next"],
    "Nuxt.js": ["nuxt"],
    Svelte: ["svelte"],
    Express: ["express"],
    Fastify: ["fastify"],
    Koa: ["koa"],
    NestJS: ["@nestjs/core"],
    TypeScript: ["typescript"],
    Tailwind: ["tailwindcss"],
    Prisma: ["prisma", "@prisma/client"],
    MongoDB: ["mongoose", "mongodb"],
    PostgreSQL: ["pg", "postgres"],
    MySQL: ["mysql", "mysql2"],
    Redis: ["redis", "ioredis"],
    GraphQL: ["graphql", "apollo-server"],
    Jest: ["jest"],
    Vitest: ["vitest"],
    Vite: ["vite"],
    Webpack: ["webpack"],
    Electron: ["electron"],
    "Socket.io": ["socket.io"],
    Stripe: ["stripe"],
    JWT: ["jsonwebtoken"],
    Zod: ["zod"],
    "React Query": ["@tanstack/react-query"],
    Zustand: ["zustand"],
    Redux: ["redux", "@reduxjs/toolkit"],
    Drizzle: ["drizzle-orm"],
    tRPC: ["@trpc/server"],
    Hono: ["hono"],
};
/**
 * Detects the tech stack / frameworks used based on package.json dependencies.
 */
function detectStack(pkg) {
    var _a, _b;
    if (!pkg)
        return [];
    const allDeps = {
        ...((_a = pkg.dependencies) !== null && _a !== void 0 ? _a : {}),
        ...((_b = pkg.devDependencies) !== null && _b !== void 0 ? _b : {}),
    };
    return Object.entries(STACK_MAP)
        .filter(([, packages]) => packages.some((p) => p in allDeps))
        .map(([name]) => name);
}
/**
 * Generate a safe example value based on the env key name.
 */
function generateExampleValue(key) {
    const lower = key.toLowerCase();
    if (lower.includes("secret") ||
        lower.includes("password") ||
        lower.includes("pass")) {
        return "your_secret_here";
    }
    if ((lower.includes("api") || lower.includes("private")) &&
        lower.includes("key")) {
        return "your_api_key_here";
    }
    if (lower.includes("token"))
        return "your_token_here";
    if (lower.includes("url") || lower.includes("uri")) {
        if (lower.includes("database") ||
            lower.includes("db") ||
            lower.includes("mongo")) {
            return "mongodb://localhost:27017/your_db";
        }
        if (lower.includes("redis"))
            return "redis://localhost:6379";
        if (lower.includes("postgres") || lower.includes("pg")) {
            return "postgresql://user:password@localhost:5432/your_db";
        }
        return "https://your-url-here.com";
    }
    if (lower.includes("host"))
        return "localhost";
    if (lower.includes("port"))
        return "3000";
    if (lower.includes("email") || lower.includes("mail"))
        return "your@email.com";
    if (lower.includes("name"))
        return "your_name_here";
    if (lower.includes("id"))
        return "your_id_here";
    if (lower.includes("debug") ||
        lower.includes("enable") ||
        lower.includes("disable")) {
        return "false";
    }
    if (lower.includes("env") || lower.includes("mode"))
        return "development";
    if (lower.includes("expire") ||
        lower.includes("ttl") ||
        lower.includes("timeout")) {
        return "3600";
    }
    return "your_value_here";
}
/**
 * Scans .env / .env.example and returns safe example env vars.
 */
function scanEnvFile(projectRoot) {
    const envFiles = [".env.example", ".env.sample", ".env"];
    for (const envFile of envFiles) {
        const envPath = path_1.default.join(projectRoot, envFile);
        if (!fs_1.default.existsSync(envPath))
            continue;
        const lines = fs_1.default.readFileSync(envPath, "utf-8").split("\n");
        const result = [];
        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith("#")) {
                result.push(line);
                continue;
            }
            const eqIndex = trimmed.indexOf("=");
            if (eqIndex === -1) {
                result.push(line);
                continue;
            }
            const key = trimmed.substring(0, eqIndex).trim();
            result.push(`${key}=${generateExampleValue(key)}`);
        }
        return { found: true, content: result.join("\n"), sourceFile: envFile };
    }
    return { found: false };
}
/**
 * Detect the broad project type from package.json structure.
 * Note: projectRoot param kept for future use (e.g. checking file structure).
 */
function detectProjectType(_projectRoot, pkg) {
    var _a, _b, _c;
    if (!pkg)
        return "Node.js Project";
    const deps = {
        ...((_a = pkg.dependencies) !== null && _a !== void 0 ? _a : {}),
        ...((_b = pkg.devDependencies) !== null && _b !== void 0 ? _b : {}),
    };
    if (pkg.bin)
        return "CLI Tool";
    if (deps["electron"])
        return "Desktop App";
    if (deps["next"] || deps["nuxt"])
        return "Full-Stack Web App";
    if (deps["react"] ||
        deps["vue"] ||
        deps["svelte"] ||
        deps["@angular/core"]) {
        return "Frontend Web App";
    }
    if (Object.keys(deps).some((d) => [
        "express",
        "fastify",
        "koa",
        "hapi",
        "@nestjs/core",
        "hono",
    ].includes(d))) {
        return "Backend API";
    }
    if ((_c = pkg.keywords) === null || _c === void 0 ? void 0 : _c.includes("cli"))
        return "CLI Tool";
    if (pkg.main)
        return "Node.js Library";
    return "Node.js Project";
}
/**
 * Extract non-internal scripts from package.json.
 */
function extractScripts(pkg) {
    if (!(pkg === null || pkg === void 0 ? void 0 : pkg.scripts))
        return {};
    const ignore = new Set([
        "postinstall",
        "prepare",
        "prepublishOnly",
        "prepack",
    ]);
    return Object.fromEntries(Object.entries(pkg.scripts).filter(([name]) => !ignore.has(name)));
}
/**
 * Detect which config files exist in the project root.
 */
function detectConfigs(projectRoot) {
    const exists = (...files) => files.some((f) => fs_1.default.existsSync(path_1.default.join(projectRoot, f)));
    return {
        docker: exists("Dockerfile", "docker-compose.yml", "docker-compose.yaml"),
        eslint: exists(".eslintrc", ".eslintrc.js", ".eslintrc.json", ".eslintrc.yml"),
        prettier: exists(".prettierrc", ".prettierrc.js", "prettier.config.js"),
        ci: exists(".github/workflows", ".travis.yml", "circle.yml", ".gitlab-ci.yml"),
        license: exists("LICENSE", "LICENSE.md", "LICENSE.txt"),
        contributing: exists("CONTRIBUTING.md", "CONTRIBUTING"),
        changelog: exists("CHANGELOG.md", "CHANGELOG"),
    };
}
/**
 * Resolve the repository URL from various package.json repository formats.
 */
function resolveRepository(repository) {
    var _a;
    if (!repository)
        return null;
    if (typeof repository === "string")
        return repository;
    return (_a = repository.url) !== null && _a !== void 0 ? _a : null;
}
/**
 * Main scanner — aggregates all project information.
 */
function scanProject(projectRoot = process.cwd()) {
    var _a, _b, _c, _d, _e, _f, _g;
    const pkg = readPackageJson(projectRoot);
    const stack = detectStack(pkg);
    const envInfo = scanEnvFile(projectRoot);
    const projectType = detectProjectType(projectRoot, pkg);
    const scripts = extractScripts(pkg);
    const configs = detectConfigs(projectRoot);
    return {
        name: (_a = pkg === null || pkg === void 0 ? void 0 : pkg.name) !== null && _a !== void 0 ? _a : path_1.default.basename(projectRoot),
        version: (_b = pkg === null || pkg === void 0 ? void 0 : pkg.version) !== null && _b !== void 0 ? _b : "1.0.0",
        description: (_c = pkg === null || pkg === void 0 ? void 0 : pkg.description) !== null && _c !== void 0 ? _c : null,
        projectType,
        stack,
        scripts,
        envInfo,
        configs,
        pkg,
        author: (_d = pkg === null || pkg === void 0 ? void 0 : pkg.author) !== null && _d !== void 0 ? _d : null,
        license: (_e = pkg === null || pkg === void 0 ? void 0 : pkg.license) !== null && _e !== void 0 ? _e : "MIT",
        repository: resolveRepository(pkg === null || pkg === void 0 ? void 0 : pkg.repository),
        homepage: (_f = pkg === null || pkg === void 0 ? void 0 : pkg.homepage) !== null && _f !== void 0 ? _f : null,
        keywords: (_g = pkg === null || pkg === void 0 ? void 0 : pkg.keywords) !== null && _g !== void 0 ? _g : [],
    };
}
//# sourceMappingURL=scanner.js.map