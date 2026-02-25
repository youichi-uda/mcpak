# mcpak

Package manager for MCP (Model Context Protocol) servers.

## Quick Start

```bash
# Install mcpak globally
pnpm install -g @mcpak/cli

# Check registry connectivity
mcpak health

# Search for packages
mcpak search <query>

# Install a package
mcpak install <package-name>

# List installed packages
mcpak list
```

## Commands

### `mcpak health`

Check registry connectivity.

```bash
mcpak health
mcpak health --registry http://custom-registry:8787
```

**Options:**
- `-r, --registry <url>` — Registry URL (default: `http://localhost:8787`)

### `mcpak init`

Initialize a new `mcpak.json` manifest in the current directory.

```bash
mcpak init
```

### `mcpak publish`

Publish an MCP server package to the registry.

```bash
mcpak publish
mcpak publish --dir ./my-package --token <token> --registry <url>
```

**Options:**
- `-d, --dir <dir>` — Package directory (default: `.`)
- `-t, --token <token>` — Auth token
- `-r, --registry <url>` — Registry URL

### `mcpak install <name>`

Install an MCP server package from the registry.

```bash
mcpak install my-mcp-server
```

**Options:**
- `-r, --registry <url>` — Registry URL

### `mcpak uninstall <name>`

Uninstall an MCP server package.

```bash
mcpak uninstall my-mcp-server
```

### `mcpak list`

List all installed MCP server packages.

```bash
mcpak list
```

### `mcpak update`

Check for and apply updates to installed packages.

```bash
mcpak update
mcpak update --registry <url>
```

**Options:**
- `-r, --registry <url>` — Registry URL

### `mcpak search <query>`

Search the registry for MCP server packages.

```bash
mcpak search filesystem
mcpak search --limit 50 database
```

**Options:**
- `-r, --registry <url>` — Registry URL
- `-l, --limit <n>` — Max results (default: `20`)

## Manifest Format (`mcpak.json`)

Each MCP server package includes a `mcpak.json` manifest:

```json
{
  "name": "my-mcp-server",
  "version": "1.0.0",
  "description": "My MCP server",
  "mcpServer": {
    "command": "node",
    "args": ["server.js"],
    "env": {
      "API_KEY": "..."
    }
  }
}
```

## Directory Structure

mcpak stores data in `~/.mcpak/`:

```
~/.mcpak/
├── packages/          # Extracted package files
│   └── <name>/
│       ├── mcpak.json
│       └── ...
└── lockfile.json      # Installed packages metadata
```

When you install a package, mcpak also registers it in `~/.claude.json` so Claude Code can discover the MCP server.

## Registry API

The mcpak registry provides these endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/packages` | List all packages |
| GET | `/packages/search?q=<term>` | Search packages |
| GET | `/packages/:name` | Package info + versions |
| GET | `/packages/:name/:version/download` | Download tarball |
| POST | `/packages/publish` | Publish package (auth required) |
| POST | `/packages/:name/check-update` | Check for updates |

## Development

```bash
# Clone and install
git clone <repo-url>
cd mcpak
pnpm install

# Build all packages
pnpm build

# Run CLI tests
pnpm --filter @mcpak/cli test

# Run E2E tests (requires local registry)
pnpm --filter @mcpak/e2e test
```

### Project Structure

```
packages/
├── shared/    # Shared TypeScript types
├── cli/       # CLI application
└── e2e/       # End-to-end tests
```
