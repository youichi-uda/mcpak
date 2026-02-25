import { Command } from "commander";
import { join, resolve } from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { RegistryClient } from "../lib/registry-client.js";
import { packDirectory } from "../lib/tar.js";
import { DEFAULT_REGISTRY } from "../lib/paths.js";
import { CliError } from "../lib/errors.js";
import * as ui from "../lib/ui.js";
import type { McpakManifest } from "@mcpak/shared";

export const publishCommand = new Command("publish")
  .description("Publish an MCP server package to the registry")
  .option("-r, --registry <url>", "Registry URL", DEFAULT_REGISTRY)
  .option("-t, --token <token>", "Auth token")
  .option("-d, --dir <dir>", "Package directory", ".")
  .action(
    async (opts: { registry: string; token?: string; dir: string }) => {
      const pkgDir = resolve(opts.dir);

      const manifestPath = join(pkgDir, "mcpak.json");
      if (!existsSync(manifestPath)) {
        throw new CliError("mcpak.json not found in package directory.");
      }

      const manifest: McpakManifest = JSON.parse(
        readFileSync(manifestPath, "utf-8"),
      );

      const tarball = await ui.withSpinner(
        `Packing ${manifest.name}@${manifest.version}…`,
        () => packDirectory(pkgDir),
      );

      const client = new RegistryClient(opts.registry, opts.token);
      const result = await ui.withSpinner(
        `Publishing to ${opts.registry}…`,
        () =>
          client.publish(
            {
              name: manifest.name,
              version: manifest.version,
              description: manifest.description,
              manifest,
            },
            tarball,
          ),
      );

      ui.success(`Published ${result.name}@${result.version}`);
    },
  );
