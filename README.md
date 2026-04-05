# Readme Gen

> A zero-dependency CLI tool and Node.js library that scans your project and generates a professional, publish-ready `README.md` — written in TypeScript.

[![npm version](https://badge.fury.io/js/smartreadme.svg)](https://www.npmjs.com/package/smartreadme)
[![npm downloads](https://img.shields.io/npm/dm/smartreadme.svg)](https://www.npmjs.com/package/smartreadme)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)

---

## 📋 About

**smartreadme** scans your `package.json`, detects your tech stack, reads your scripts, checks for Docker and CI configs, and safely masks any `.env` variables — then outputs a polished, structured `README.md` in seconds.

- **Zero dependencies** at runtime — nothing to install beyond the tool itself.
- **Safe `.env` handling** — real secret values are never written to your README; they are replaced with clearly labelled example placeholders.
- **Auto backup** — if a `README.md` already exists it is renamed to `README.backup.<timestamp>.md` before writing.
- **Works as a CLI or a programmatic API** — import `scan`, `generate`, and `run` directly in your own scripts.

---

## ✨ Features

- ✅ Detects 30+ frameworks and libraries (React, Vue, Next.js, Express, Prisma, tRPC, Hono…)
- ✅ Generates npm badges, license badge, and per-tech-stack shield badges automatically
- ✅ Masks `.env` / `.env.example` values with safe, contextual placeholders
- ✅ Produces a scripts table from `package.json`
- ✅ Adds Docker usage section when `Dockerfile` / `docker-compose.yml` is detected
- ✅ Adds API Reference section for backend/library project types
- ✅ Backs up any existing README before overwriting
- ✅ Fully typed — ships with `.d.ts` declaration files
- 🚧 Plugin system for custom section builders — coming soon

---

## 🛠️ Tech Stack

- **TypeScript** — strict mode, full declaration output
- **Node.js** — CommonJS, no runtime dependencies
- **ts-node** — for running tests directly without a build step

---

## 📦 Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [npm](https://www.npmjs.com/) v9 or higher

---

## 🚀 Getting Started

### Install globally (CLI usage)

```bash
npm install -g smartreadme
```

### Install locally (programmatic API)

```bash
npm install --save-dev readme-gen
```

### Clone and develop

```bash
git clone https://github.com/yourusername/readme-gen.git
cd readme-gen

# Install dev dependencies
npm install

# Build TypeScript → dist/
npm run build

# Run the CLI from dist
npm start
```

---

## 💻 Usage

### CLI

Run inside any Node.js project directory:

```bash
smartreadme
```

This scans the current directory, generates `README.md`, and backs up any existing file.

#### CLI Options

| Flag | Alias | Description |
|------|-------|-------------|
| `--help` | `-h` | Show help message |
| `--version` | `-v` | Print version number |
| `--output <file>` | `-o` | Output filename (default: `README.md`) |
| `--overwrite` | `-f` | Overwrite existing README without backup |
| `--preview` | `-p` | Print README to terminal, no file written |
| `--dir <path>` | | Target directory (default: current directory) |

#### Examples

```bash
# Generate README in current directory
readme-gen

# Preview without writing
readme-gen --preview

# Write to a custom file name
readme-gen --output DOCS.md

# Target a different project folder
readme-gen --dir ./my-other-project

# Overwrite without backup
readme-gen --overwrite
```

### Programmatic API

```typescript
import { scan, generate, run } from 'readme-gen';

// Scan + generate in one step (writes README.md to disk)
const result = run('/path/to/project');
console.log(result.outPath);   // absolute path to the written file
console.log(result.markdown);  // the raw markdown string

// Or do it in two steps
const data = scan('/path/to/project');
const markdown = generate(data);
console.log(markdown);

// Access individual helpers
import { scanEnvFile, generateExampleValue, detectStack } from 'readme-gen';

const env = scanEnvFile('/path/to/project');
// { found: true, content: 'DB_URL=mongodb://localhost:27017/your_db\n...', sourceFile: '.env' }

const placeholder = generateExampleValue('DATABASE_URL');
// 'mongodb://localhost:27017/your_db'
```

---

## 🔐 Environment Variable Masking

`readme-gen` scans `.env.example`, `.env.sample`, or `.env` (in that order of preference). Real values are **never** written to the README — instead, each key is matched against a set of patterns and replaced with a descriptive placeholder:

| Key pattern | Example output |
|-------------|----------------|
| `*PASSWORD*`, `*SECRET*`, `*PASS*` | `your_secret_here` |
| `*API_KEY*`, `*PRIVATE_KEY*` | `your_api_key_here` |
| `*TOKEN*` | `your_token_here` |
| `*DATABASE_URL*`, `*MONGO*` | `mongodb://localhost:27017/your_db` |
| `*REDIS_URL*` | `redis://localhost:6379` |
| `*POSTGRES*` | `postgresql://user:password@localhost:5432/your_db` |
| `PORT` | `3000` |
| `NODE_ENV` | `development` |

> ⚠️ Even if you accidentally paste a `.env` with real secrets, they will not appear in the output README.

---

## 📜 Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| `npm run build` | `tsc --project tsconfig.json` | Compile TypeScript to `dist/` |
| `npm run dev` | `tsc --project tsconfig.json --watch` | Watch mode compilation |
| `npm start` | `node dist/bin/cli.js` | Run the compiled CLI |
| `npm test` | `ts-node --project tsconfig.json test/test.ts` | Run the test suite |
| `npm run typecheck` | `tsc --noEmit` | Type-check without emitting files |

---

## 📁 Project Structure

```
readme-gen/
├── src/
│   ├── types.ts       # All TypeScript interfaces and type definitions
│   ├── scanner.ts     # Project scanner (package.json, stack, env, configs)
│   ├── generator.ts   # Markdown section builders
│   └── index.ts       # Public API (scan, generate, run) + re-exports
├── bin/
│   └── cli.ts         # CLI entry point — argument parsing and file I/O
├── demo/
│   └── index.html     # Interactive browser demo — open and try it locally
├── test/
│   └── test.ts        # Test suite (20 assertions, zero test framework deps)
├── dist/              # Compiled output (generated by `npm run build`)
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🌐 Demo

Open `demo/index.html` directly in your browser — no server needed. Fill in your project details, select your stack, paste a `.env`, and click **Generate README** to see a live preview with masked env values. You can download the result as `README.md`.

---

## 📡 API Reference

### `scan(projectRoot?: string): ProjectData`

Scans the given directory (default: `process.cwd()`) and returns a `ProjectData` object.

### `generate(data: ProjectData): string`

Takes `ProjectData` and returns a complete README markdown string.

### `run(projectRoot?: string, options?: RunOptions): RunResult`

Combines `scan` + `generate` + file write in one call. Backs up any existing README.

```typescript
interface RunOptions {
  output?: string;    // default: 'README.md'
  overwrite?: boolean; // default: false
}

interface RunResult {
  outPath: string;
  data: ProjectData;
  markdown: string;
}
```

### `generateExampleValue(key: string): string`

Returns a safe placeholder value for the given env variable key name.

### `scanEnvFile(projectRoot: string): EnvInfo`

Reads `.env.example` / `.env.sample` / `.env` and returns masked content.

### `detectStack(pkg: PackageJson | null): string[]`

Returns an array of detected framework/library names from `package.json` deps.

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m "feat: add amazing feature"`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

Please make sure to run `npm run typecheck` and `npm test` before submitting.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.