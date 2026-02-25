import { Command } from "commander";
import { join } from "node:path";
import { existsSync, rmSync } from "node:fs";
import { removeLockfileEntry, readLockfile } from "../lib/lockfile.js";
import { removeMcpServer } from "../lib/config.js";
import { PACKAGES_DIR } from "../lib/paths.js";
import { CliError } from "../lib/errors.js";
import * as ui from "../lib/ui.js";

export const uninstallCommand = new Command("uninstall")
  .description("Uninstall an MCP server package")
  .argument("<name>", "Package name")
  .action((name: string) => {
    const lockfile = readLockfile();
    if (!lockfile.packages[name]) {
      throw new CliError(`Package ${name} is not installed.`);
    }

    const pkgDir = join(PACKAGES_DIR, name);
    if (existsSync(pkgDir)) {
      rmSync(pkgDir, { recursive: true, force: true });
    }

    removeMcpServer(name);
    removeLockfileEntry(name);

    ui.success(`Uninstalled ${name}.`);
  });
