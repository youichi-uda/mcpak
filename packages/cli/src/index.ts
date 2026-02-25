import { Command } from "commander";
import { healthCommand } from "./commands/health.js";
import { installCommand } from "./commands/install.js";
import { listCommand } from "./commands/list.js";
import { uninstallCommand } from "./commands/uninstall.js";
import { publishCommand } from "./commands/publish.js";
import { updateCommand } from "./commands/update.js";
import { initCommand } from "./commands/init.js";
import { searchCommand } from "./commands/search.js";
import { handleError } from "./lib/errors.js";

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
program.addCommand(updateCommand);
program.addCommand(initCommand);
program.addCommand(searchCommand);

program.parseAsync().catch(handleError);
