import { Command } from "commander";
import { createInterface } from "node:readline";
import { join } from "node:path";
import { existsSync } from "node:fs";
import { writeFileSync } from "node:fs";
import { CliError } from "../lib/errors.js";
import * as ui from "../lib/ui.js";

function ask(
  rl: ReturnType<typeof createInterface>,
  question: string,
  defaultValue?: string,
): Promise<string> {
  const suffix = defaultValue ? ` (${defaultValue})` : "";
  return new Promise((resolve) => {
    rl.question(`${question}${suffix}: `, (answer) => {
      resolve(answer.trim() || defaultValue || "");
    });
  });
}

export const initCommand = new Command("init")
  .description("Initialize a new mcpak.json in the current directory")
  .action(async () => {
    const outputPath = join(process.cwd(), "mcpak.json");
    if (existsSync(outputPath)) {
      throw new CliError("mcpak.json already exists in this directory.");
    }

    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    try {
      const name = await ask(rl, "Package name");
      if (!name) {
        throw new CliError("Package name is required.");
      }

      const version = await ask(rl, "Version", "1.0.0");
      const description = await ask(rl, "Description", "");
      const command = await ask(rl, "MCP server command", "node");
      const argsRaw = await ask(
        rl,
        "MCP server args (comma-separated)",
        "",
      );
      const args = argsRaw
        ? argsRaw.split(",").map((a) => a.trim())
        : [];

      const manifest = {
        name,
        version,
        description: description || undefined,
        mcpServer: {
          command,
          args,
        },
      };

      writeFileSync(outputPath, JSON.stringify(manifest, null, 2) + "\n");
      ui.success(`Created mcpak.json`);
    } finally {
      rl.close();
    }
  });
