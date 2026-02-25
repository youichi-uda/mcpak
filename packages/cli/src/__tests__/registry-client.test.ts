import { describe, it, expect, vi, beforeEach } from "vitest";
import { RegistryClient } from "../lib/registry-client";

describe("RegistryClient", () => {
  let client: RegistryClient;

  beforeEach(() => {
    client = new RegistryClient("http://localhost:8787", "test-token");
  });

  it("constructs correct health URL", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ status: "ok", timestamp: "2025-01-01" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await client.health();
    expect(mockFetch).toHaveBeenCalledWith("http://localhost:8787/health");
    expect(result.status).toBe("ok");

    vi.unstubAllGlobals();
  });

  it("throws on non-ok health response", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });
    vi.stubGlobal("fetch", mockFetch);

    await expect(client.health()).rejects.toThrow("Health check failed: 500");

    vi.unstubAllGlobals();
  });

  it("sends Authorization header for publish", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({ ok: true, name: "test", version: "1.0.0" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    await client.publish(
      { name: "test", version: "1.0.0", manifest: {} },
      Buffer.from("fake-tarball"),
    );

    const callArgs = mockFetch.mock.calls[0];
    expect(callArgs[1].headers.Authorization).toBe("Bearer test-token");

    vi.unstubAllGlobals();
  });
});
