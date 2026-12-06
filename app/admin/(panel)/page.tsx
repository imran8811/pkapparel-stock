import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRightIcon, PlusIcon } from "lucide-react";
import { OrderStatusPill, PageHeader, Panel } from "@/components/admin/page-parts";
import { Button } from "@/components/ui/button";
import { adminApi, getStaff } from "@/lib/admin/session";
import { DELIVERY_LABELS } from "@/lib/admin/labels";
import { ADMIN_TIME_ZONE, formatRelative } from "@/lib/admin/time";
import type { Dashboard } from "@/lib/admin/types";
import { formatRupees } from "@/lib/stock";

export const metadata: Metadata = { title: "Dashboard" };

function greeting(): string {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: ADMIN_TIME_ZONE }).format(new Date()));
  return hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
}

export default async function DashboardPage() {
  const [staff, dashboard] = await Promise.all([getStaff(), adminApi<Dashboard>("/v1/admin/dashboard")]);
  const { orders, customers, stock } = dashboard;

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${staff.name.split(" ")[0]}`}
        description="What needs attention today."
        actions={
          <Button asChild size="sm">
            <Link href="/admin/stock/new">
              <PlusIcon />
              New listing
            </Link>
          </Button>
        }
      />

      <section aria-labelledby="orders" className="mb-8">
        <h2 id="orders" className="mb-3 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
          Orders
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Stat label="Payments to check" value={orders.payments_to_check} href="/admin/payments" highlight={orders.payments_to_check > 0} />
          <Stat
            label="Paid, to send or hand over"
            value={orders.to_send}
            href="/admin/orders?status=confirmed"
            highlight={orders.late > 0}
            note={orders.late > 0 ? `${orders.late} late` : undefined}
          />
          <Stat label="Awaiting payment" value={orders.awaiting_payment} href="/admin/orders?status=awaiting_payment" />
          <Stat label="Sent by cargo" value={orders.shipped} href="/admin/orders?status=shipped" note="Mark them delivered once they arrive" />
          <Stat label="Buyer accounts" value={customers.total} href="/admin/customers" note={`${customers.new_30_days} new in 30 days`} />
        </div>
      </section>

      <section aria-labelledby="stock" className="mb-8">
        <h2 id="stock" className="mb-3 font-mono text-[11px] tracking-[0.2em] text-muted-foreground uppercase">
          Stock
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Listings on the website" value={stock.listings_shown} href="/admin/stock" />
          <Stat label="Sets in stock" value={stock.sets_in_stock} href="/admin/stock/report" />
          <Stat label="Stock value" value={formatRupees(stock.value_cents)} href="/admin/stock/report" note="At the set prices" />
          <Stat
            label="Shown colors sold out"
            value={stock.colors_sold_out}
            href="/admin/stock?status=active"
            highlight={stock.colors_sold_out > 0}
            note={stock.colors_sold_out > 0 ? "Buyers see them as sold out" : undefined}
          />
        </div>
      </section>

      <Panel title="Latest orders">
        {dashboard.latest_orders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No orders yet. Orders buyers place on the website appear here.</p>
        ) : (
          <ul className="-my-3 divide-y">
            {dashboard.latest_orders.map((order) => (
              <li key={order.id}>
                <Link href={`/admin/orders/${order.id}`} className="group flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm">
                      <span className="font-mono font-medium group-hover:text-denim-600">{order.order_no}</span>
                      <span className="text-muted-foreground">
                        {" "}
                        · {order.company_name}, {order.city}
                      </span>
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {order.total_sets} {order.total_sets === 1 ? "set" : "sets"} · {DELIVERY_LABELS[order.delivery]} · {formatRelative(order.placed_at)}
                    </p>
                  </div>
                  <span className="text-sm tabular-nums">{formatRupees(order.total_cents)}</span>
                  <OrderStatusPill status={order.status} delivery={order.delivery} />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link href="/admin/orders" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-denim-600 hover:underline">
          All orders <ArrowRightIcon className="size-3.5" />
        </Link>
      </Panel>
    </>
  );
}

function Stat({ label, value, href, note, highlight }: { label: string; value: number | string; href: string; note?: string; highlight?: boolean }) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border bg-white p-5 transition-colors hover:border-denim-300 data-[highlight=true]:border-stitch-300 data-[highlight=true]:bg-orange-50/60"
      data-highlight={highlight ? "true" : undefined}
    >
      <p className="font-heading text-3xl font-semibold tracking-tight text-denim-950 tabular-nums">{typeof value === "number" ? value.toLocaleString("en-US") : value}</p>
      <p className="mt-1 text-sm text-muted-foreground group-hover:text-foreground">{label}</p>
      {note ? <p className="mt-2 text-xs text-muted-foreground">{note}</p> : null}
    </Link>
  );
}
