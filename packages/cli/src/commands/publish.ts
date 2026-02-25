import { Command } from "commander";
import { join, resolve } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { RegistryClient } from "../lib/registry-client";
import { packDirectory } from "../lib/tar";
import { DEFAULT_REGISTRY } from "../lib/paths";
import type { McpakManifest } from "@mcpak/shared";

export const publishCommand = new Command("publish")
  .description("Publish an MCP server package to the registry")
  .option("-r, --registry <url>", "Registry URL", DEFAULT_REGISTRY)
  .option("-t, --token <token>", "Auth token")
  .option("-d, --dir <dir>", "Package directory", ".")
  .action(
    async (opts: { registry: string; token?: string; dir: string }) => {
      const pkgDir = resolve(opts.dir);

      // Read mcpak.json
      const manifestPath = join(pkgDir, "mcpak.json");
      if (!existsSync(manifestPath)) {
        console.error("mcpak.json not found in package directory.");
        process.exit(1);
      }

      const manifest: McpakManifest = JSON.parse(
        readFileSync(manifestPath, "utf-8"),
      );

      console.log(`Packing ${manifest.name}@${manifest.version}...`);
      const tarball = await packDirectory(pkgDir);

      console.log(`Publishing to ${opts.registry}...`);
      const client = new RegistryClient(opts.registry, opts.token);
      const result = await client.publish(
        {
          name: manifest.name,
          version: manifest.version,
          description: manifest.description,
          manifest,
        },
        tarball,
      );

      console.log(`Published ${result.name}@${result.version}`);
    },
  );
