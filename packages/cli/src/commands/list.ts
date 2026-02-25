import { Command } from "commander";
import { readLockfile } from "../lib/lockfile";

export const listCommand = new Command("list")
  .description("List installed MCP server packages")
  .action(() => {
    const lockfile = readLockfile();
    const entries = Object.values(lockfile.packages);

    if (entries.length === 0) {
      console.log("No packages installed.");
      return;
    }

    console.log("Installed packages:\n");
    for (const entry of entries) {
      console.log(`  ${entry.name}@${entry.version}`);
      console.log(`    checksum: ${entry.checksum.slice(0, 12)}...`);
      console.log(`    installed: ${entry.installedAt}`);
      console.log();
    }
  });
