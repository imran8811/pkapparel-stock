import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Pill } from "@/components/admin/page-parts";
import { adminApi } from "@/lib/admin/session";
import { formatDay } from "@/lib/admin/time";
import type { PageSummary } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Terms & privacy" };

export default async function PagesPage() {
  const pages = await adminApi<PageSummary[]>("/v1/admin/pages");

  return (
    <>
      <PageHeader
        title="Terms & privacy"
        description="The terms of sale (with returns) and the privacy policy, linked in the footer and at sign-up and checkout. Have a lawyer review them before the shop opens."
      />
      <ul className="overflow-hidden rounded-2xl border bg-white">
        {pages.map((page) => (
          <li key={page.slug} className="flex items-center gap-4 border-b px-5 py-4 last:border-b-0">
            <div className="min-w-0 flex-1">
              <Link href={`/admin/pages/${page.slug}`} className="font-medium hover:text-denim-600">
                {page.title}
              </Link>
              <p className="mt-0.5 font-mono text-xs text-muted-foreground">/{page.slug}</p>
            </div>
            <span className="hidden text-xs text-muted-foreground sm:block">Edited {formatDay(page.updated_at)}</span>
            {page.is_published ? <Pill tone="green">Published</Pill> : <Pill tone="neutral">Hidden</Pill>}
          </li>
        ))}
      </ul>
    </>
  );
}
