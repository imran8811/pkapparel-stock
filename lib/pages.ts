import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { api, ApiError } from "@/lib/api";

/** A page staff edit in Admin → Pages: the terms and returns ("terms") and the privacy policy ("privacy"). */
export type ContentPage = {
  slug: string;
  title: string;
  body_html: string;
  seo_title: string | null;
  seo_description: string | null;
  updated_at: string;
};

/** A published page, or null. Cached until staff save it (tags "pages" and "page:{slug}"). */
export async function getPage(slug: string): Promise<ContentPage | null> {
  "use cache";
  cacheLife("max");
  cacheTag("pages", `page:${slug}`);

  try {
    return await api<ContentPage>(`/v1/pages/${encodeURIComponent(slug)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
