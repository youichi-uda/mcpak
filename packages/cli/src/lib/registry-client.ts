import type {
  HealthResponse,
  PackageInfoResponse,
  PublishResponse,
  CheckUpdateResponse,
  SearchResponse,
} from "@mcpak/shared";

export class RegistryClient {
  constructor(
    private baseUrl: string,
    private token?: string,
  ) {}

  private headers(): Record<string, string> {
    const h: Record<string, string> = {};
    if (this.token) {
      h["Authorization"] = `Bearer ${this.token}`;
    }
    return h;
  }

  async health(): Promise<HealthResponse> {
    const res = await fetch(`${this.baseUrl}/health`);
    if (!res.ok) throw new Error(`Health check failed: ${res.status}`);
    return res.json();
  }

  async getPackage(name: string): Promise<PackageInfoResponse> {
    const res = await fetch(`${this.baseUrl}/packages/${name}`);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(
        (body as { error?: string }).error ?? `Failed to get package: ${res.status}`,
      );
    }
    return res.json();
  }

  async downloadVersion(
    name: string,
    version: string,
  ): Promise<ArrayBuffer> {
    const res = await fetch(
      `${this.baseUrl}/packages/${name}/${version}/download`,
    );
    if (!res.ok) throw new Error(`Download failed: ${res.status}`);
    return res.arrayBuffer();
  }

  async publish(
    metadata: {
      name: string;
      version: string;
      description?: string;
      author?: string;
      manifest: unknown;
    },
    tarball: Buffer,
  ): Promise<PublishResponse> {
    const form = new FormData();
    form.append("metadata", JSON.stringify(metadata));
    form.append(
      "tarball",
      new Blob([tarball], { type: "application/gzip" }),
      `${metadata.name}-${metadata.version}.tar.gz`,
    );

    const res = await fetch(`${this.baseUrl}/packages/publish`, {
      method: "POST",
      headers: this.headers(),
      body: form,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(
        (body as { error?: string }).error ?? `Publish failed: ${res.status}`,
      );
    }
    return res.json();
  }

  async search(
    query: string,
    limit = 20,
    offset = 0,
  ): Promise<SearchResponse> {
    const params = new URLSearchParams({
      q: query,
      limit: String(limit),
      offset: String(offset),
    });
    const res = await fetch(
      `${this.baseUrl}/packages/search?${params}`,
    );
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(
        (body as { error?: string }).error ?? `Search failed: ${res.status}`,
      );
    }
    return res.json();
  }

  async checkUpdate(
    name: string,
    currentVersion: string,
  ): Promise<CheckUpdateResponse> {
    const res = await fetch(
      `${this.baseUrl}/packages/${name}/check-update`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentVersion }),
      },
    );
    if (!res.ok) throw new Error(`Check update failed: ${res.status}`);
    return res.json();
  }
}
