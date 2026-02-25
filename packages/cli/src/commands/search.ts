import { Command } from "commander";
import { RegistryClient } from "../lib/registry-client.js";
import { DEFAULT_REGISTRY } from "../lib/paths.js";
import * as ui from "../lib/ui.js";

export const searchCommand = new Command("search")
  .description("Search for MCP server packages in the registry")
  .argument("<query>", "Search term")
  .option("-r, --registry <url>", "Registry URL", DEFAULT_REGISTRY)
  .option("-l, --limit <n>", "Max results", "20")
  .action(async (query: string, opts: { registry: string; limit: string }) => {
    const client = new RegistryClient(opts.registry);
    const data = await ui.withSpinner("Searching registry…", () =>
      client.search(query, Number(opts.limit)),
    );

    if (data.results.length === 0) {
      ui.info(`No packages found for "${query}".`);
      return;
    }

    ui.info(`Found ${data.total} package(s) for "${query}":\n`);
    for (const pkg of data.results) {
      console.log(`  ${pkg.name}`);
      if (pkg.description) {
        console.log(`    ${pkg.description}`);
      }
      if (pkg.author) {
        console.log(`    author: ${pkg.author}`);
      }
      console.log(`    updated: ${pkg.updatedAt}`);
      console.log();
    }
  });
