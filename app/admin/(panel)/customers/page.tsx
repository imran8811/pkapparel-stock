import type { Metadata } from "next";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { EmptyState, PageHeader, Pager, Pill } from "@/components/admin/page-parts";
import { inputClass } from "@/components/admin/styles";
import { adminApiWithMeta } from "@/lib/admin/session";
import { formatRelative } from "@/lib/admin/time";
import type { AdminCustomerRow, Pagination } from "@/lib/admin/types";
import { formatRupees } from "@/lib/stock";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Buyers" };

export default async function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  const search = (await searchParams) as { q?: string; page?: string };
  const q = search.q?.trim() || undefined;
  const page = Math.max(1, Number(search.page) || 1);

  const { data: customers, meta } = await adminApiWithMeta<AdminCustomerRow[], { pagination: Pagination }>("/v1/admin/customers", { query: { q, page } });

  const href = (target: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (target > 1) params.set("page", String(target));
    return `/admin/customers${params.size ? `?${params}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="Buyers"
        description={`Shop accounts from the website, newest first${meta.pagination.total ? ` (${meta.pagination.total.toLocaleString("en-US")})` : ""}. Open one to see its orders and addresses, add notes, or block it.`}
      />

      <form action="/admin/customers" className="mb-5 flex flex-wrap gap-2">
        <div className="relative min-w-60 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <input name="q" defaultValue={q} placeholder="Search shop, name, email, phone or city" aria-label="Search buyers" className={cn(inputClass, "pl-9")} />
        </div>
        <button type="submit" className="h-10 rounded-lg bg-denim-900 px-4 text-sm font-medium text-white hover:bg-denim-800">
          Search
        </button>
      </form>

      {customers.length === 0 ? (
        <EmptyState title={q ? "No buyers match" : "No buyer accounts yet"}>
          {q ? "Try another search." : "Shops that sign up on the website show up here."}
        </EmptyState>
      ) : (
        <ul className="overflow-hidden rounded-2xl border bg-white">
          {customers.map((customer) => (
            <li key={customer.id} className="border-b last:border-b-0">
              <Link href={`/admin/customers/${customer.id}`} className="grid grid-cols-1 gap-1 px-4 py-3.5 hover:bg-cotton-50 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-4 sm:px-5">
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                    <span className="font-medium">{customer.company_name}</span>
                    <span className="text-muted-foreground">
                      {customer.contact_name} · {customer.business_type_label}
                    </span>
                  </p>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {customer.city} · {customer.phone} · {customer.email}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:flex-col sm:items-end sm:gap-1">
                  <div className="flex gap-1.5">
                    {customer.status === "blocked" ? <Pill tone="red">Blocked</Pill> : null}
                    {!customer.email_verified ? <Pill tone="orange">Email not confirmed</Pill> : null}
                    <Pill tone={customer.orders ? "blue" : "muted"}>
                      {customer.orders} {customer.orders === 1 ? "order" : "orders"}
                    </Pill>
                  </div>
                  {customer.total_cents > 0 ? <span className="text-sm tabular-nums">{formatRupees(customer.total_cents)}</span> : null}
                  <span className="text-xs text-muted-foreground">Joined {formatRelative(customer.created_at)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Pager page={meta.pagination.page} pages={meta.pagination.pages} href={href} />
    </>
  );
}
