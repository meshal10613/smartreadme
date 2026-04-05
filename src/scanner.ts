import fs from "fs";
import path from "path";
import type {
    PackageJson,
    EnvInfo,
    DetectedConfigs,
    ProjectType,
    ProjectData,
} from "./types";

/**
 * Reads and parses package.json from the target project root.
 */
export function readPackageJson(projectRoot: string): PackageJson | null {
    const pkgPath = path.join(projectRoot, "package.json");
    if (!fs.existsSync(pkgPath)) return null;
    try {
        return JSON.parse(fs.readFileSync(pkgPath, "utf-8")) as PackageJson;
    } catch {
        return null;
    }
}

const STACK_MAP: Record<string, string[]> = {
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
export function detectStack(pkg: PackageJson | null): string[] {
    if (!pkg) return [];

    const allDeps: Record<string, string> = {
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {}),
    };

    return Object.entries(STACK_MAP)
        .filter(([, packages]) => packages.some((p) => p in allDeps))
        .map(([name]) => name);
}

/**
 * Generate a safe example value based on the env key name.
 */
export function generateExampleValue(key: string): string {
    const lower = key.toLowerCase();

    if (
        lower.includes("secret") ||
        lower.includes("password") ||
        lower.includes("pass")
    ) {
        return "your_secret_here";
    }
    if (
        (lower.includes("api") || lower.includes("private")) &&
        lower.includes("key")
    ) {
        return "your_api_key_here";
    }
    if (lower.includes("token")) return "your_token_here";
    if (lower.includes("url") || lower.includes("uri")) {
        if (
            lower.includes("database") ||
            lower.includes("db") ||
            lower.includes("mongo")
        ) {
            return "mongodb://localhost:27017/your_db";
        }
        if (lower.includes("redis")) return "redis://localhost:6379";
        if (lower.includes("postgres") || lower.includes("pg")) {
            return "postgresql://user:password@localhost:5432/your_db";
        }
        return "https://your-url-here.com";
    }
    if (lower.includes("host")) return "localhost";
    if (lower.includes("port")) return "3000";
    if (lower.includes("email") || lower.includes("mail"))
        return "your@email.com";
    if (lower.includes("name")) return "your_name_here";
    if (lower.includes("id")) return "your_id_here";
    if (
        lower.includes("debug") ||
        lower.includes("enable") ||
        lower.includes("disable")
    ) {
        return "false";
    }
    if (lower.includes("env") || lower.includes("mode")) return "development";
    if (
        lower.includes("expire") ||
        lower.includes("ttl") ||
        lower.includes("timeout")
    ) {
        return "3600";
    }
    return "your_value_here";
}

/**
 * Scans .env / .env.example and returns safe example env vars.
 */
export function scanEnvFile(projectRoot: string): EnvInfo {
    const envFiles = [".env.example", ".env.sample", ".env"];

    for (const envFile of envFiles) {
        const envPath = path.join(projectRoot, envFile);
        if (!fs.existsSync(envPath)) continue;

        const lines = fs.readFileSync(envPath, "utf-8").split("\n");
        const result: string[] = [];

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
export function detectProjectType(
    _projectRoot: string,
    pkg: PackageJson | null,
): ProjectType {
    if (!pkg) return "Node.js Project";

    const deps: Record<string, string> = {
        ...(pkg.dependencies ?? {}),
        ...(pkg.devDependencies ?? {}),
    };

    if (pkg.bin) return "CLI Tool";
    if (deps["electron"]) return "Desktop App";
    if (deps["next"] || deps["nuxt"]) return "Full-Stack Web App";
    if (
        deps["react"] ||
        deps["vue"] ||
        deps["svelte"] ||
        deps["@angular/core"]
    ) {
        return "Frontend Web App";
    }
    if (
        Object.keys(deps).some((d) =>
            [
                "express",
                "fastify",
                "koa",
                "hapi",
                "@nestjs/core",
                "hono",
            ].includes(d),
        )
    ) {
        return "Backend API";
    }
    if (pkg.keywords?.includes("cli")) return "CLI Tool";
    if (pkg.main) return "Node.js Library";

    return "Node.js Project";
}

/**
 * Extract non-internal scripts from package.json.
 */
export function extractScripts(
    pkg: PackageJson | null,
): Record<string, string> {
    if (!pkg?.scripts) return {};
    const ignore = new Set([
        "postinstall",
        "prepare",
        "prepublishOnly",
        "prepack",
    ]);
    return Object.fromEntries(
        Object.entries(pkg.scripts).filter(([name]) => !ignore.has(name)),
    );
}

/**
 * Detect which config files exist in the project root.
 */
export function detectConfigs(projectRoot: string): DetectedConfigs {
    const exists = (...files: string[]): boolean =>
        files.some((f) => fs.existsSync(path.join(projectRoot, f)));

    return {
        docker: exists(
            "Dockerfile",
            "docker-compose.yml",
            "docker-compose.yaml",
        ),
        eslint: exists(
            ".eslintrc",
            ".eslintrc.js",
            ".eslintrc.json",
            ".eslintrc.yml",
        ),
        prettier: exists(".prettierrc", ".prettierrc.js", "prettier.config.js"),
        ci: exists(
            ".github/workflows",
            ".travis.yml",
            "circle.yml",
            ".gitlab-ci.yml",
        ),
        license: exists("LICENSE", "LICENSE.md", "LICENSE.txt"),
        contributing: exists("CONTRIBUTING.md", "CONTRIBUTING"),
        changelog: exists("CHANGELOG.md", "CHANGELOG"),
    };
}

/**
 * Resolve the repository URL from various package.json repository formats.
 */
export function resolveRepository(
    repository: PackageJson["repository"],
): string | null {
    if (!repository) return null;
    if (typeof repository === "string") return repository;
    return repository.url ?? null;
}

/**
 * Main scanner — aggregates all project information.
 */
export function scanProject(projectRoot: string = process.cwd()): ProjectData {
    const pkg = readPackageJson(projectRoot);
    const stack = detectStack(pkg);
    const envInfo = scanEnvFile(projectRoot);
    const projectType = detectProjectType(projectRoot, pkg);
    const scripts = extractScripts(pkg);
    const configs = detectConfigs(projectRoot);

    return {
        name: pkg?.name ?? path.basename(projectRoot),
        version: pkg?.version ?? "1.0.0",
        description: pkg?.description ?? null,
        projectType,
        stack,
        scripts,
        envInfo,
        configs,
        pkg,
        author: pkg?.author ?? null,
        license: pkg?.license ?? "MIT",
        repository: resolveRepository(pkg?.repository),
        homepage: pkg?.homepage ?? null,
        keywords: pkg?.keywords ?? [],
    };
}
