import { Command } from "commander";
import type { HealthResponse } from "@mcpak/shared";

const program = new Command();

program
  .name("mcpak")
  .description("Package manager for MCP servers")
  .version("0.0.1");

program
  .command("health")
  .description("Check registry health")
  .option("-r, --registry <url>", "Registry URL", "http://localhost:8787")
  .action(async (opts: { registry: string }) => {
    const res = await fetch(`${opts.registry}/health`);
    const data: HealthResponse = await res.json();
    console.log(`Registry status: ${data.status} (${data.timestamp})`);
  });

program.parse();
