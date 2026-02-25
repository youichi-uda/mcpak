import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { runCli } from "../helpers/cli.js";
import { startRegistry, stopRegistry } from "../helpers/registry.js";

const REGISTRY_PORT = 8799;
const REGISTRY_URL = `http://localhost:${REGISTRY_PORT}`;

let tempHome: string;
let tempProject: string;

beforeAll(async () => {
  // Create isolated temp directories
  tempHome = mkdtempSync(join(tmpdir(), "mcpak-e2e-home-"));
  tempProject = mkdtempSync(join(tmpdir(), "mcpak-e2e-proj-"));

  // Start local registry
  await startRegistry(REGISTRY_PORT);
}, 20_000);

afterAll(async () => {
  await stopRegistry();
  // Cleanup temp dirs
  rmSync(tempHome, { recursive: true, force: true });
  rmSync(tempProject, { recursive: true, force: true });
});

function cliEnv() {
  return {
    MCPAK_HOME: join(tempHome, ".mcpak"),
    CLAUDE_CONFIG: join(tempHome, ".claude.json"),
  };
}

describe("E2E: mcpak CLI", () => {
  it("mcpak health — checks registry connectivity", async () => {
    const result = await runCli(["health", "--registry", REGISTRY_URL], {
      env: cliEnv(),
    });
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("ok");
  });

  it("mcpak init — generates mcpak.json", async () => {
    const result = await runCli(["init"], { cwd: tempProject, env: cliEnv() });
    expect(result.exitCode).toBe(0);
    expect(existsSync(join(tempProject, "mcpak.json"))).toBe(true);
  });

  it("mcpak publish — publishes a test package", async () => {
    // Create a test package
    const pkgDir = mkdtempSync(join(tmpdir(), "mcpak-e2e-pkg-"));
    writeFileSync(
      join(pkgDir, "mcpak.json"),
      JSON.stringify({
        name: "e2e-test-pkg",
        version: "1.0.0",
        description: "E2E test package",
        mcpServer: {
          command: "node",
          args: ["server.js"],
        },
      }),
    );
    writeFileSync(join(pkgDir, "server.js"), "console.log('hello');");

    const result = await runCli(
      ["publish", "--registry", REGISTRY_URL, "--dir", pkgDir],
      { env: cliEnv() },
    );
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Published e2e-test-pkg@1.0.0");

    rmSync(pkgDir, { recursive: true, force: true });
  });

  it("mcpak search — finds the published package", async () => {
    const result = await runCli(
      ["search", "e2e-test", "--registry", REGISTRY_URL],
      { env: cliEnv() },
    );
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("e2e-test-pkg");
  });

  it("mcpak install — installs a package", async () => {
    const result = await runCli(
      ["install", "e2e-test-pkg", "--registry", REGISTRY_URL],
      { env: cliEnv() },
    );
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("Installed e2e-test-pkg@1.0.0");

    // Verify lockfile exists
    const lockfilePath = join(tempHome, ".mcpak", "lockfile.json");
    expect(existsSync(lockfilePath)).toBe(true);
    const lockfile = JSON.parse(readFileSync(lockfilePath, "utf-8"));
    expect(lockfile.packages["e2e-test-pkg"]).toBeDefined();
  });

  it("mcpak list — shows installed packages", async () => {
    const result = await runCli(["list"], { env: cliEnv() });
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toContain("e2e-test-pkg@1.0.0");
  });

  it("mcpak update — reports no update available", async () => {
    const result = await runCli(
      ["update", "--registry", REGISTRY_URL],
      { env: cliEnv() },
    );
    expect(result.exitCode).toBe(0);
  });

  it("mcpak uninstall — removes a package", async () => {
    const result = await runCli(["uninstall", "e2e-test-pkg"], {
      env: cliEnv(),
    });
    expect(result.exitCode).toBe(0);

    // Verify lockfile updated
    const lockfilePath = join(tempHome, ".mcpak", "lockfile.json");
    const lockfile = JSON.parse(readFileSync(lockfilePath, "utf-8"));
    expect(lockfile.packages["e2e-test-pkg"]).toBeUndefined();
  });
});
