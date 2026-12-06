import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { api } from "@/lib/api";

/** The company and its contacts, kept by staff in Admin → Settings (GET /v1/site). */
export type Site = {
  company: {
    name: string;
    legal_name: string | null;
    /** The street address, without the city. */
    address: string | null;
    city: string;
    postal_code: string | null;
  };
  /** whatsapp: the number in digits with the country code (923001234567), or null when there is none. */
  contact: { phone: string; whatsapp: string | null; email: string };
};

/** Company info and contacts from the API, cached until the admin saves settings (the "site" tag). */
export async function getSite(): Promise<Site> {
  "use cache";
  cacheLife("max");
  cacheTag("site");

  return api<Site>("/v1/site");
}

/** "Shop 4, Azam Cloth Market, Lahore 54000", or null when no street address is set. */
export function companyAddress(company: Site["company"]): string | null {
  if (!company.address) return null;
  return `${company.address}, ${company.city}${company.postal_code ? ` ${company.postal_code}` : ""}`;
}
