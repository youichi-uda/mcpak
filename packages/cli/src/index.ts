import { Command } from "commander";
import { healthCommand } from "./commands/health";
import { installCommand } from "./commands/install";
import { listCommand } from "./commands/list";
import { uninstallCommand } from "./commands/uninstall";
import { publishCommand } from "./commands/publish";

const program = new Command();

program
  .name("mcpak")
  .description("Package manager for MCP servers")
  .version("0.0.1");

program.addCommand(healthCommand);
program.addCommand(installCommand);
program.addCommand(listCommand);
program.addCommand(uninstallCommand);
program.addCommand(publishCommand);

program.parse();
