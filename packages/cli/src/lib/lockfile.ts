import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import type { Lockfile, LockfileEntry } from "@mcpak/shared";
import { LOCKFILE_PATH } from "./paths";

export function readLockfile(): Lockfile {
  if (!existsSync(LOCKFILE_PATH)) {
    return { packages: {} };
  }
  return JSON.parse(readFileSync(LOCKFILE_PATH, "utf-8"));
}

export function writeLockfile(lockfile: Lockfile): void {
  const dir = dirname(LOCKFILE_PATH);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true });
  }
  writeFileSync(LOCKFILE_PATH, JSON.stringify(lockfile, null, 2) + "\n");
}

export function setLockfileEntry(name: string, entry: LockfileEntry): void {
  const lf = readLockfile();
  lf.packages[name] = entry;
  writeLockfile(lf);
}

export function removeLockfileEntry(name: string): void {
  const lf = readLockfile();
  delete lf.packages[name];
  writeLockfile(lf);
}
