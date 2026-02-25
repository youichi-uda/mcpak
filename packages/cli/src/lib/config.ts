import { readFileSync, writeFileSync, existsSync } from "node:fs";
import type { ClaudeMcpConfig, ClaudeMcpServerEntry } from "@mcpak/shared";
import { CLAUDE_CONFIG_PATH } from "./paths";

function readConfig(): ClaudeMcpConfig {
  if (!existsSync(CLAUDE_CONFIG_PATH)) {
    return { mcpServers: {} };
  }
  const raw = JSON.parse(readFileSync(CLAUDE_CONFIG_PATH, "utf-8"));
  return { mcpServers: raw.mcpServers ?? {}, ...raw };
}

function writeConfig(config: ClaudeMcpConfig): void {
  writeFileSync(CLAUDE_CONFIG_PATH, JSON.stringify(config, null, 2) + "\n");
}

export function addMcpServer(name: string, entry: ClaudeMcpServerEntry): void {
  const config = readConfig();
  config.mcpServers[name] = entry;
  writeConfig(config);
}

export function removeMcpServer(name: string): void {
  const config = readConfig();
  delete config.mcpServers[name];
  writeConfig(config);
}

export function hasMcpServer(name: string): boolean {
  const config = readConfig();
  return name in config.mcpServers;
}
