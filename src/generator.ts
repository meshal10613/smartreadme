import type { ProjectData, ProjectType } from "./types";

/**
 * Generates a professional README.md from scanned project data.
 */
export function generateReadme(data: ProjectData): string {
    const sections: string[] = [
        buildHeader(data),
        buildBadges(data),
        buildDescription(data),
        buildFeatures(),
        buildStack(data),
        buildPrerequisites(data),
        buildInstallation(data),
        buildEnvSection(data),
        buildUsage(data),
        buildScripts(data),
        buildDocker(data),
        buildApiReference(data),
        buildContributing(),
        buildLicense(data),
    ].filter((s): s is string => s.length > 0);

    return sections.join("\n\n---\n\n");
}

// ── Section builders ──────────────────────────────────────────────────────────

function buildHeader(data: ProjectData): string {
    const topThree = data.stack.slice(0, 3).join(", ") || "Node.js";
    const subtitle = data.description
        ? `> ${data.description}`
        : `> A ${data.projectType} built with ${topThree}.`;

    return [`# ${formatName(data.name)}`, "", subtitle].join("\n");
}

function buildBadges(data: ProjectData): string {
    const badges: string[] = [];

    if (data.pkg?.name && !data.pkg.private) {
        const encoded = encodeURIComponent(data.name);
        badges.push(
            `[![npm version](https://badge.fury.io/js/${encoded}.svg)](https://www.npmjs.com/package/${data.name})`,
            `[![npm downloads](https://img.shields.io/npm/dm/${data.name}.svg)](https://www.npmjs.com/package/${data.name})`,
        );
    }

    badges.push(
        `[![License: ${data.license}](https://img.shields.io/badge/License-${encodeURIComponent(data.license)}-yellow.svg)](https://opensource.org/licenses/${data.license})`,
    );

    const stackBadges: Record<string, string> = {
        React: "![React](https://img.shields.io/badge/React-20232A?style=flat&logo=react&logoColor=61DAFB)",
        Vue: "![Vue](https://img.shields.io/badge/Vue.js-35495E?style=flat&logo=vue.js&logoColor=4FC08D)",
        "Next.js":
            "![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=next.js&logoColor=white)",
        TypeScript:
            "![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)",
        Express:
            "![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)",
        MongoDB:
            "![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=flat&logo=mongodb&logoColor=white)",
        PostgreSQL:
            "![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)",
        Tailwind:
            "![Tailwind](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)",
        Redis: "![Redis](https://img.shields.io/badge/Redis-DC382D?style=flat&logo=redis&logoColor=white)",
        NestJS: "![NestJS](https://img.shields.io/badge/NestJS-E0234E?style=flat&logo=nestjs&logoColor=white)",
        GraphQL:
            "![GraphQL](https://img.shields.io/badge/GraphQL-E10098?style=flat&logo=graphql&logoColor=white)",
        Docker: "![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)",
    };

    for (const tech of data.stack) {
        const badge = stackBadges[tech];
        if (badge) badges.push(badge);
    }

    if (data.configs.docker) {
        const dockerBadge = stackBadges["Docker"];
        if (dockerBadge && !data.stack.includes("Docker"))
            badges.push(dockerBadge);
    }

    return badges.join(" ");
}

function buildDescription(data: ProjectData): string {
    const topStack =
        data.stack.length > 0 ? ` built using ${data.stack.join(", ")}` : "";
    const body =
        data.description ??
        `**${formatName(data.name)}** is a ${data.projectType.toLowerCase()}${topStack}. Add a more detailed description here.`;

    return ["## 📋 About", "", body].join("\n");
}

function buildFeatures(): string {
    return [
        "## ✨ Features",
        "",
        "- ✅ Feature one — describe it here",
        "- ✅ Feature two — describe it here",
        "- ✅ Feature three — describe it here",
        "- 🚧 Upcoming feature — coming soon",
    ].join("\n");
}

function buildStack(data: ProjectData): string {
    if (data.stack.length === 0) return "";
    return [
        "## 🛠️ Tech Stack",
        "",
        ...data.stack.map((t) => `- **${t}**`),
    ].join("\n");
}

function buildPrerequisites(data: ProjectData): string {
    const deps: Record<string, string> = {
        ...(data.pkg?.dependencies ?? {}),
        ...(data.pkg?.devDependencies ?? {}),
    };

    const lines = [
        "## 📦 Prerequisites",
        "",
        "Make sure you have the following installed:",
        "",
        "- [Node.js](https://nodejs.org/) v18 or higher",
        "- [npm](https://www.npmjs.com/) v9 or higher",
    ];

    if (data.configs.docker)
        lines.push("- [Docker](https://www.docker.com/) & Docker Compose");
    if (deps["mongodb"] || deps["mongoose"])
        lines.push("- [MongoDB](https://www.mongodb.com/) instance");
    if (deps["pg"] || deps["postgres"])
        lines.push("- [PostgreSQL](https://www.postgresql.org/) instance");
    if (deps["mysql"] || deps["mysql2"])
        lines.push("- [MySQL](https://www.mysql.com/) instance");
    if (deps["redis"] || deps["ioredis"])
        lines.push("- [Redis](https://redis.io/) instance");

    return lines.join("\n");
}

function buildInstallation(data: ProjectData): string {
    const repoUrl = data.repository
        ? data.repository.replace("git+", "").replace(/\.git$/, "")
        : `https://github.com/yourusername/${data.name}`;

    const lines = [
        "## 🚀 Getting Started",
        "",
        "### Installation",
        "",
        "```bash",
        "# Clone the repository",
        `git clone ${repoUrl}.git`,
        `cd ${data.name}`,
        "",
        "# Install dependencies",
        "npm install",
        "```",
    ];

    if (data.projectType === "CLI Tool" && data.pkg?.name) {
        lines.push(
            "",
            "### Or install globally via npm",
            "",
            "```bash",
            `npm install -g ${data.name}`,
            "```",
        );
    }

    return lines.join("\n");
}

function buildEnvSection(data: ProjectData): string {
    if (!data.envInfo.found || !data.envInfo.content) return "";

    return [
        "## 🔐 Environment Variables",
        "",
        "Copy the example environment file and fill in your values:",
        "",
        "```bash",
        "cp .env.example .env",
        "```",
        "",
        "Then edit `.env` with your configuration:",
        "",
        "```env",
        data.envInfo.content,
        "```",
        "",
        "> ⚠️ **Never commit your real `.env` file.** Make sure `.env` is in your `.gitignore`.",
    ].join("\n");
}

function buildUsage(data: ProjectData): string {
    const devCmd = data.scripts["dev"]
        ? "npm run dev"
        : data.scripts["start"]
          ? "npm start"
          : "npm run serve";

    const lines = ["## 💻 Usage", ""];

    if (data.projectType === "CLI Tool") {
        lines.push(
            "```bash",
            `${data.name} [options]`,
            "",
            "# Show help",
            `${data.name} --help`,
            "```",
        );
    } else if (data.projectType === "Backend API") {
        lines.push(
            "```bash",
            "# Start the server",
            devCmd,
            "```",
            "",
            "The server will be running at `http://localhost:3000`",
            "",
            "### Example API Request",
            "",
            "```bash",
            "curl -X GET http://localhost:3000/api/health",
            "```",
        );
    } else if (data.projectType === "Node.js Library") {
        const camel = camelCase(data.name);
        lines.push(
            "```typescript",
            `import ${camel} from '${data.name}';`,
            "",
            "// Example usage",
            `const result = ${camel}.doSomething();`,
            "console.log(result);",
            "```",
        );
    } else {
        lines.push(
            "```bash",
            "# Start development server",
            devCmd,
            "```",
            "",
            "Open [http://localhost:3000](http://localhost:3000) in your browser.",
        );
    }

    return lines.join("\n");
}

const SCRIPT_DESCRIPTIONS: Record<string, string> = {
    dev: "Start development server with hot reload",
    start: "Start the production server",
    build: "Build the project for production",
    test: "Run the test suite",
    lint: "Lint and check code style",
    format: "Format code with Prettier",
    preview: "Preview the production build locally",
    deploy: "Deploy to production",
    seed: "Seed the database with sample data",
    migrate: "Run database migrations",
    generate: "Generate code / types",
    typecheck: "Run TypeScript type checking",
};

function buildScripts(data: ProjectData): string {
    const entries = Object.entries(data.scripts);
    if (entries.length === 0) return "";

    const rows = entries.map(([name, cmd]) => {
        const desc = SCRIPT_DESCRIPTIONS[name] ?? "Run this script";
        return `| \`npm run ${name}\` | \`${cmd}\` | ${desc} |`;
    });

    return [
        "## 📜 Available Scripts",
        "",
        "| Script | Command | Description |",
        "|--------|---------|-------------|",
        ...rows,
    ].join("\n");
}

function buildDocker(data: ProjectData): string {
    if (!data.configs.docker) return "";

    return [
        "## 🐳 Docker",
        "",
        "```bash",
        "# Build and start containers",
        "docker-compose up --build",
        "",
        "# Run in detached mode",
        "docker-compose up -d",
        "",
        "# Stop containers",
        "docker-compose down",
        "```",
    ].join("\n");
}

function buildApiReference(data: ProjectData): string {
    const apiTypes: ProjectType[] = ["Backend API", "Node.js Library"];
    if (!apiTypes.includes(data.projectType)) return "";

    return [
        "## 📡 API Reference",
        "",
        "### Base URL",
        "",
        "```",
        "http://localhost:3000/api",
        "```",
        "",
        "### Endpoints",
        "",
        "| Method | Endpoint | Description |",
        "|--------|----------|-------------|",
        "| `GET` | `/health` | Health check |",
        "| `GET` | `/your-endpoint` | Add your endpoints here |",
        "| `POST` | `/your-endpoint` | Add your endpoints here |",
        "",
        "> 📘 Expand this section as your API grows.",
    ].join("\n");
}

function buildContributing(): string {
    return [
        "## 🤝 Contributing",
        "",
        "Contributions are welcome! Please follow these steps:",
        "",
        "1. Fork the repository",
        "2. Create your feature branch: `git checkout -b feature/amazing-feature`",
        '3. Commit your changes: `git commit -m "feat: add amazing feature"`',
        "4. Push to the branch: `git push origin feature/amazing-feature`",
        "5. Open a Pull Request",
        "",
        "Please make sure to update tests as appropriate.",
    ].join("\n");
}

function buildLicense(data: ProjectData): string {
    const authorName =
        typeof data.author === "string"
            ? data.author
            : (data.author?.name ?? null);

    const lines = [
        "## 📄 License",
        "",
        `This project is licensed under the **${data.license} License** — see the [LICENSE](LICENSE) file for details.`,
    ];

    if (authorName) {
        lines.push("", `© ${new Date().getFullYear()} ${authorName}`);
    }

    return lines.join("\n");
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatName(name: string): string {
    return name.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function camelCase(str: string): string {
    return str.replace(/[-_](.)/g, (_, c: string) => c.toUpperCase());
}
