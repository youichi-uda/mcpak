import { Command } from "commander";
import { join } from "node:path";
import { existsSync, rmSync } from "node:fs";
import { removeLockfileEntry, readLockfile } from "../lib/lockfile";
import { removeMcpServer } from "../lib/config";
import { PACKAGES_DIR } from "../lib/paths";

export const uninstallCommand = new Command("uninstall")
  .description("Uninstall an MCP server package")
  .argument("<name>", "Package name")
  .action((name: string) => {
    const lockfile = readLockfile();
    if (!lockfile.packages[name]) {
      console.error(`Package ${name} is not installed.`);
      process.exit(1);
    }

    // Remove package files
    const pkgDir = join(PACKAGES_DIR, name);
    if (existsSync(pkgDir)) {
      rmSync(pkgDir, { recursive: true, force: true });
    }

    // Remove from Claude config
    removeMcpServer(name);

    // Remove from lockfile
    removeLockfileEntry(name);

    console.log(`Uninstalled ${name}.`);
  });
