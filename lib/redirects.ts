import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { api, ApiError } from "@/lib/api";

/**
 * Where a listing's old address leads now, or null. When staff rename a shown listing or move it to another
 * department, the API keeps its old address (GET /v1/stock/redirect); the listing page asks when no listing has the
 * address it was opened with. Cached until staff change the stock, like the listings.
 */
export async function findRedirect(path: string): Promise<string | null> {
  "use cache";
  cacheLife("max");
  cacheTag("stock");

  try {
    return (await api<{ to: string }>("/v1/stock/redirect", { query: { path } })).to;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
