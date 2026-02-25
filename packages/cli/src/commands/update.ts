import { Command } from "commander";
import { join } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { RegistryClient } from "../lib/registry-client.js";
import { extractTarball } from "../lib/tar.js";
import { readLockfile, setLockfileEntry } from "../lib/lockfile.js";
import { addMcpServer } from "../lib/config.js";
import { PACKAGES_DIR, DEFAULT_REGISTRY } from "../lib/paths.js";
import { CliError } from "../lib/errors.js";
import * as ui from "../lib/ui.js";
import type { McpakManifest } from "@mcpak/shared";

export const updateCommand = new Command("update")
  .description("Update installed MCP server packages")
  .argument("[name]", "Package name (omit to update all)")
  .option("-r, --registry <url>", "Registry URL", DEFAULT_REGISTRY)
  .action(async (name: string | undefined, opts: { registry: string }) => {
    const lockfile = readLockfile();
    const entries = Object.values(lockfile.packages);

    if (entries.length === 0) {
      ui.info("No packages installed.");
      return;
    }

    // Determine targets
    const targets = name
      ? entries.filter((e) => e.name === name)
      : entries;

    if (targets.length === 0) {
      throw new CliError(`Package ${name} is not installed.`);
    }

    // Check for updates
    const client = new RegistryClient(opts.registry);
    const updates: Array<{
      name: string;
      currentVersion: string;
      latestVersion: string;
    }> = [];

    for (const entry of targets) {
      const registryClient = new RegistryClient(
        entry.registryUrl || opts.registry,
      );
      const check = await ui.withSpinner(
        `Checking updates for ${entry.name}…`,
        () => registryClient.checkUpdate(entry.name, entry.version),
      );
      if (check.updateAvailable) {
        updates.push({
          name: check.name,
          currentVersion: check.currentVersion,
          latestVersion: check.latestVersion,
        });
      }
    }

    if (updates.length === 0) {
      ui.success("All packages are up to date.");
      return;
    }

    ui.info(`${updates.length} update(s) available:`);
    for (const u of updates) {
      console.log(`  ${u.name}: ${u.currentVersion} → ${u.latestVersion}`);
    }
    console.log();

    // Perform updates
    for (const u of updates) {
      const entry = lockfile.packages[u.name];
      const registryClient = new RegistryClient(
        entry.registryUrl || opts.registry,
      );

      const tarball = await ui.withSpinner(
        `Downloading ${u.name}@${u.latestVersion}…`,
        () => registryClient.downloadVersion(u.name, u.latestVersion),
      );

      const pkgDir = join(PACKAGES_DIR, u.name);
      await ui.withSpinner(`Extracting ${u.name}…`, () =>
        extractTarball(tarball, pkgDir),
      );

      const manifestPath = join(pkgDir, "mcpak.json");
      if (!existsSync(manifestPath)) {
        throw new CliError(
          `Updated package ${u.name} does not contain mcpak.json`,
        );
      }
      const manifest: McpakManifest = JSON.parse(
        readFileSync(manifestPath, "utf-8"),
      );

      addMcpServer(u.name, {
        command: manifest.mcpServer.command,
        args: manifest.mcpServer.args,
        env: manifest.mcpServer.env,
      });

      setLockfileEntry(u.name, {
        name: u.name,
        version: u.latestVersion,
        checksum: "", // Will be populated by registry in future
        registryUrl: entry.registryUrl || opts.registry,
        installedAt: new Date().toISOString(),
      });

      ui.success(`Updated ${u.name} to ${u.latestVersion}`);
    }
  });
