import { Command } from "commander";
import { RegistryClient } from "../lib/registry-client";
import { DEFAULT_REGISTRY } from "../lib/paths";

export const healthCommand = new Command("health")
  .description("Check registry health")
  .option("-r, --registry <url>", "Registry URL", DEFAULT_REGISTRY)
  .action(async (opts: { registry: string }) => {
    const client = new RegistryClient(opts.registry);
    const data = await client.health();
    console.log(`Registry status: ${data.status} (${data.timestamp})`);
  });
