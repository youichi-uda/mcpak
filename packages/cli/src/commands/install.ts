import { Command } from "commander";
import { join } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { RegistryClient } from "../lib/registry-client";
import { extractTarball } from "../lib/tar";
import { setLockfileEntry } from "../lib/lockfile";
import { addMcpServer } from "../lib/config";
import { PACKAGES_DIR, DEFAULT_REGISTRY } from "../lib/paths";
import type { McpakManifest } from "@mcpak/shared";

export const installCommand = new Command("install")
  .description("Install an MCP server package from the registry")
  .argument("<name>", "Package name")
  .option("-r, --registry <url>", "Registry URL", DEFAULT_REGISTRY)
  .action(async (name: string, opts: { registry: string }) => {
    const client = new RegistryClient(opts.registry);

    // Get package info (latest version)
    console.log(`Fetching package info for ${name}...`);
    const info = await client.getPackage(name);
    if (info.versions.length === 0) {
      console.error(`No versions published for ${name}`);
      process.exit(1);
    }
    const latest = info.versions[0];

    // Download tarball
    console.log(`Downloading ${name}@${latest.version}...`);
    const tarball = await client.downloadVersion(name, latest.version);

    // Extract to packages dir
    const pkgDir = join(PACKAGES_DIR, name);
    console.log(`Extracting to ${pkgDir}...`);
    await extractTarball(tarball, pkgDir);

    // Read manifest from extracted package
    const manifestPath = join(pkgDir, "mcpak.json");
    if (!existsSync(manifestPath)) {
      console.error("Package does not contain mcpak.json");
      process.exit(1);
    }
    const manifest: McpakManifest = JSON.parse(
      readFileSync(manifestPath, "utf-8"),
    );

    // Update Claude config
    addMcpServer(name, {
      command: manifest.mcpServer.command,
      args: manifest.mcpServer.args,
      env: manifest.mcpServer.env,
    });

    // Update lockfile
    setLockfileEntry(name, {
      name,
      version: latest.version,
      checksum: latest.checksum,
      registryUrl: opts.registry,
      installedAt: new Date().toISOString(),
    });

    console.log(
      `Installed ${name}@${latest.version} and updated Claude config.`,
    );
  });
