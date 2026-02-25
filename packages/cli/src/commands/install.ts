import { Command } from "commander";
import { join } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { RegistryClient } from "../lib/registry-client.js";
import { extractTarball } from "../lib/tar.js";
import { setLockfileEntry } from "../lib/lockfile.js";
import { addMcpServer } from "../lib/config.js";
import { PACKAGES_DIR, DEFAULT_REGISTRY } from "../lib/paths.js";
import { CliError } from "../lib/errors.js";
import * as ui from "../lib/ui.js";
import type { McpakManifest } from "@mcpak/shared";

export const installCommand = new Command("install")
  .description("Install an MCP server package from the registry")
  .argument("<name>", "Package name")
  .option("-r, --registry <url>", "Registry URL", DEFAULT_REGISTRY)
  .action(async (name: string, opts: { registry: string }) => {
    const client = new RegistryClient(opts.registry);

    const info = await ui.withSpinner(
      `Fetching package info for ${name}…`,
      () => client.getPackage(name),
    );
    if (info.versions.length === 0) {
      throw new CliError(`No versions published for ${name}`);
    }
    const latest = info.versions[0];

    const tarball = await ui.withSpinner(
      `Downloading ${name}@${latest.version}…`,
      () => client.downloadVersion(name, latest.version),
    );

    const pkgDir = join(PACKAGES_DIR, name);
    await ui.withSpinner(`Extracting to ${pkgDir}…`, () =>
      extractTarball(tarball, pkgDir),
    );

    const manifestPath = join(pkgDir, "mcpak.json");
    if (!existsSync(manifestPath)) {
      throw new CliError("Package does not contain mcpak.json");
    }
    const manifest: McpakManifest = JSON.parse(
      readFileSync(manifestPath, "utf-8"),
    );

    addMcpServer(name, {
      command: manifest.mcpServer.command,
      args: manifest.mcpServer.args,
      env: manifest.mcpServer.env,
    });

    setLockfileEntry(name, {
      name,
      version: latest.version,
      checksum: latest.checksum,
      registryUrl: opts.registry,
      installedAt: new Date().toISOString(),
    });

    ui.success(
      `Installed ${name}@${latest.version} and updated Claude config.`,
    );
  });
