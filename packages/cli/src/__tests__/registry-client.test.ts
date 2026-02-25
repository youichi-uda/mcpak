import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { RegistryClient } from "../lib/registry-client";

describe("RegistryClient", () => {
  let client: RegistryClient;

  beforeEach(() => {
    client = new RegistryClient("http://localhost:8787", "test-token");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  // --- health ---

  it("constructs correct health URL", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ status: "ok", timestamp: "2025-01-01" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await client.health();
    expect(mockFetch).toHaveBeenCalledWith("http://localhost:8787/health");
    expect(result.status).toBe("ok");
  });

  it("throws on non-ok health response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );
    await expect(client.health()).rejects.toThrow("Health check failed: 500");
  });

  // --- getPackage ---

  it("fetches package info", async () => {
    const pkg = { name: "foo", versions: [{ version: "1.0.0", checksum: "abc" }] };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(pkg),
      }),
    );

    const result = await client.getPackage("foo");
    expect(result).toEqual(pkg);
  });

  it("throws with error body on non-ok getPackage", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 404,
        json: () => Promise.resolve({ error: "Package not found" }),
      }),
    );
    await expect(client.getPackage("missing")).rejects.toThrow(
      "Package not found",
    );
  });

  it("throws with status fallback when getPackage error body is unparseable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error("invalid json")),
      }),
    );
    await expect(client.getPackage("bad")).rejects.toThrow(
      "Failed to get package: 500",
    );
  });

  // --- downloadVersion ---

  it("downloads a version tarball", async () => {
    const buf = new ArrayBuffer(8);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        arrayBuffer: () => Promise.resolve(buf),
      }),
    );

    const result = await client.downloadVersion("foo", "1.0.0");
    expect(result).toBe(buf);
    expect(vi.mocked(fetch)).toHaveBeenCalledWith(
      "http://localhost:8787/packages/foo/1.0.0/download",
    );
  });

  it("throws on non-ok downloadVersion", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 404 }),
    );
    await expect(client.downloadVersion("foo", "1.0.0")).rejects.toThrow(
      "Download failed: 404",
    );
  });

  // --- publish ---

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
  });

  it("does not send Authorization header without token", async () => {
    const noTokenClient = new RegistryClient("http://localhost:8787");
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () =>
        Promise.resolve({ ok: true, name: "test", version: "1.0.0" }),
    });
    vi.stubGlobal("fetch", mockFetch);

    await noTokenClient.publish(
      { name: "test", version: "1.0.0", manifest: {} },
      Buffer.from("fake-tarball"),
    );

    const callArgs = mockFetch.mock.calls[0];
    expect(callArgs[1].headers.Authorization).toBeUndefined();
  });

  it("throws with error body on non-ok publish", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 409,
        json: () => Promise.resolve({ error: "Version already exists" }),
      }),
    );
    await expect(
      client.publish(
        { name: "test", version: "1.0.0", manifest: {} },
        Buffer.from("fake"),
      ),
    ).rejects.toThrow("Version already exists");
  });

  it("throws with status fallback when publish error body is unparseable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error("invalid json")),
      }),
    );
    await expect(
      client.publish(
        { name: "test", version: "1.0.0", manifest: {} },
        Buffer.from("fake"),
      ),
    ).rejects.toThrow("Publish failed: 500");
  });

  // --- search ---

  it("searches for packages", async () => {
    const response = {
      results: [{ name: "foo", description: "a pkg", author: null, updatedAt: "2025-01-01" }],
      total: 1,
      limit: 20,
      offset: 0,
    };
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(response),
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await client.search("foo");
    expect(result).toEqual(response);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8787/packages/search?q=foo&limit=20&offset=0",
    );
  });

  it("throws with error body on non-ok search", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: () => Promise.resolve({ error: "Query parameter 'q' is required" }),
      }),
    );
    await expect(client.search("")).rejects.toThrow(
      "Query parameter 'q' is required",
    );
  });

  it("throws with status fallback when search error body is unparseable", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.reject(new Error("invalid json")),
      }),
    );
    await expect(client.search("test")).rejects.toThrow(
      "Search failed: 500",
    );
  });

  // --- checkUpdate ---

  it("checks for updates", async () => {
    const response = {
      name: "foo",
      currentVersion: "1.0.0",
      latestVersion: "2.0.0",
      updateAvailable: true,
    };
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(response),
    });
    vi.stubGlobal("fetch", mockFetch);

    const result = await client.checkUpdate("foo", "1.0.0");
    expect(result).toEqual(response);
    expect(mockFetch).toHaveBeenCalledWith(
      "http://localhost:8787/packages/foo/check-update",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentVersion: "1.0.0" }),
      },
    );
  });

  it("throws on non-ok checkUpdate", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500 }),
    );
    await expect(client.checkUpdate("foo", "1.0.0")).rejects.toThrow(
      "Check update failed: 500",
    );
  });
});
