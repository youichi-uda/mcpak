import { describe, it, expect, afterEach, vi } from "vitest";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const { tempDir } = vi.hoisted(() => {
  const { mkdtempSync } = require("node:fs");
  const { join } = require("node:path");
  const { tmpdir } = require("node:os");
  return { tempDir: mkdtempSync(join(tmpdir(), "mcpak-test-")) };
});

vi.mock("../lib/paths", () => ({
  MCPAK_HOME: tempDir,
  LOCKFILE_PATH: join(tempDir, "lockfile.json"),
}));

import {
  readLockfile,
  writeLockfile,
  setLockfileEntry,
  removeLockfileEntry,
} from "../lib/lockfile";

describe("lockfile", () => {
  afterEach(() => {
    try {
      rmSync(join(tempDir, "lockfile.json"));
    } catch {}
  });

  it("returns empty lockfile when file does not exist", () => {
    const lf = readLockfile();
    expect(lf).toEqual({ packages: {} });
  });

  it("writes and reads lockfile", () => {
    const lockfile = {
      packages: {
        "test-pkg": {
          name: "test-pkg",
          version: "1.0.0",
          checksum: "abc123",
          registryUrl: "http://localhost:8787",
          installedAt: "2025-01-01T00:00:00.000Z",
        },
      },
    };
    writeLockfile(lockfile);
    const result = readLockfile();
    expect(result).toEqual(lockfile);
  });

  it("sets a lockfile entry", () => {
    setLockfileEntry("my-pkg", {
      name: "my-pkg",
      version: "2.0.0",
      checksum: "def456",
      registryUrl: "http://localhost:8787",
      installedAt: "2025-06-01T00:00:00.000Z",
    });
    const lf = readLockfile();
    expect(lf.packages["my-pkg"]).toBeDefined();
    expect(lf.packages["my-pkg"].version).toBe("2.0.0");
  });

  it("removes a lockfile entry", () => {
    setLockfileEntry("to-remove", {
      name: "to-remove",
      version: "1.0.0",
      checksum: "xyz",
      registryUrl: "http://localhost:8787",
      installedAt: "2025-01-01T00:00:00.000Z",
    });
    removeLockfileEntry("to-remove");
    const lf = readLockfile();
    expect(lf.packages["to-remove"]).toBeUndefined();
  });
});
