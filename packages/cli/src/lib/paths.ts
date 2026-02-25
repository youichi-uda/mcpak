import { join } from "node:path";
import { homedir } from "node:os";

/** Root directory for mcpak data: ~/.mcpak/ */
export const MCPAK_HOME = process.env.MCPAK_HOME ?? join(homedir(), ".mcpak");

/** Directory where packages are extracted. */
export const PACKAGES_DIR = join(MCPAK_HOME, "packages");

/** Lockfile path. */
export const LOCKFILE_PATH = join(MCPAK_HOME, "lockfile.json");

/** Claude Code config file path. */
export const CLAUDE_CONFIG_PATH = process.env.CLAUDE_CONFIG ?? join(homedir(), ".claude.json");

/** Default registry URL. */
export const DEFAULT_REGISTRY = "http://localhost:8787";
