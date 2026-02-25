import { describe, it, expect, afterEach, vi } from "vitest";
import { rmSync } from "node:fs";
import { join } from "node:path";

const { configPath } = vi.hoisted(() => {
  const { mkdtempSync } = require("node:fs");
  const { join } = require("node:path");
  const { tmpdir } = require("node:os");
  const tempDir = mkdtempSync(join(tmpdir(), "mcpak-config-test-"));
  return { configPath: join(tempDir, ".claude.json") };
});

vi.mock("../lib/paths", () => ({
  CLAUDE_CONFIG_PATH: configPath,
}));

import { addMcpServer, removeMcpServer, hasMcpServer } from "../lib/config";

describe("config", () => {
  afterEach(() => {
    try {
      rmSync(configPath);
    } catch {}
  });

  it("adds an MCP server entry", () => {
    addMcpServer("test-server", {
      command: "node",
      args: ["server.js"],
    });
    expect(hasMcpServer("test-server")).toBe(true);
  });

  it("removes an MCP server entry", () => {
    addMcpServer("to-remove", { command: "node" });
    removeMcpServer("to-remove");
    expect(hasMcpServer("to-remove")).toBe(false);
  });

  it("preserves existing entries when adding", () => {
    addMcpServer("server-a", { command: "a" });
    addMcpServer("server-b", { command: "b" });
    expect(hasMcpServer("server-a")).toBe(true);
    expect(hasMcpServer("server-b")).toBe(true);
  });
});
