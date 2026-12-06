import type { ApiError } from "@/lib/api";

/**
 * A lazy route chunk that failed to download: usually a deploy replaced the
 * hashed file the open tab still points at, or the network dropped. A reload fixes both.
 */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return (
    error.name === "ChunkLoadError" ||
    /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
      error.message,
    )
  );
}

/** A short heading for an error state; the API's own message goes under it. */
export function errorTitle(error: Pick<ApiError, "code" | "status">): string {
  if (error.code === "NETWORK_ERROR") return "Can't reach the server";
  if (error.status === 429) return "Too many requests";
  if (error.status !== undefined && error.status >= 500) return "Server trouble";
  return "Something went wrong";
}
