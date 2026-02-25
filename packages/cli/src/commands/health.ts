import { Command } from "commander";
import { RegistryClient } from "../lib/registry-client.js";
import { DEFAULT_REGISTRY } from "../lib/paths.js";
import * as ui from "../lib/ui.js";

export const healthCommand = new Command("health")
  .description("Check registry health")
  .option("-r, --registry <url>", "Registry URL", DEFAULT_REGISTRY)
  .action(async (opts: { registry: string }) => {
    const client = new RegistryClient(opts.registry);
    const data = await ui.withSpinner("Checking registry health…", () =>
      client.health(),
    );
    ui.success(`Registry status: ${data.status} (${data.timestamp})`);
  });
