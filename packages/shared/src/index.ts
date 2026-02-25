/** Health check response from the registry API. */
export interface HealthResponse {
  status: "ok";
  timestamp: string;
}

/** Metadata for a published MCP server package. */
export interface PackageMeta {
  name: string;
  version: string;
  description?: string;
}

// --- mcpak.json manifest ---

/** MCP server launch configuration inside mcpak.json. */
export interface McpServerConfig {
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

/** Schema for the mcpak.json manifest file shipped with each package. */
export interface McpakManifest {
  name: string;
  version: string;
  description?: string;
  mcpServer: McpServerConfig;
}

// --- Registry API responses ---

/** Version entry returned by the registry. */
export interface VersionInfo {
  version: string;
  checksum: string;
  publishedAt: string;
}

/** GET /packages/:name response. */
export interface PackageInfoResponse {
  name: string;
  description: string | null;
  author: string | null;
  versions: VersionInfo[];
  createdAt: string;
  updatedAt: string;
}

/** POST /packages/publish response. */
export interface PublishResponse {
  ok: true;
  name: string;
  version: string;
}

/** POST /packages/:name/check-update response. */
export interface CheckUpdateResponse {
  name: string;
  currentVersion: string;
  latestVersion: string;
  updateAvailable: boolean;
}

/** Common error response. */
export interface ErrorResponse {
  error: string;
}

/** GET /packages/search response. */
export interface SearchResponse {
  results: SearchResultItem[];
  total: number;
  limit: number;
  offset: number;
}

/** Single item in search results. */
export interface SearchResultItem {
  name: string;
  description: string | null;
  author: string | null;
  updatedAt: string;
}

// --- CLI lockfile ---

/** Single entry in the lockfile. */
export interface LockfileEntry {
  name: string;
  version: string;
  checksum: string;
  registryUrl: string;
  installedAt: string;
}

/** ~/.mcpak/lockfile.json schema. */
export interface Lockfile {
  packages: Record<string, LockfileEntry>;
}

// --- Claude Code MCP config ---

/** A single MCP server entry in Claude's config. */
export interface ClaudeMcpServerEntry {
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

/** Shape of the mcpServers section in ~/.claude.json. */
export interface ClaudeMcpConfig {
  mcpServers: Record<string, ClaudeMcpServerEntry>;
}
