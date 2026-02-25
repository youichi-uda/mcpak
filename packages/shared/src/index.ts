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
