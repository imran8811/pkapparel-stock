import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MailIcon, PhoneIcon } from "lucide-react";
import { CustomerStatusForm } from "@/components/admin/customer-status-form";
import { EmptyState, OrderStatusPill, PageHeader, Panel, Pill } from "@/components/admin/page-parts";
import { ApiError } from "@/lib/api";
import { adminApi, adminApiWithMeta } from "@/lib/admin/session";
import { formatDateTime, formatDay } from "@/lib/admin/time";
import type { AdminCustomerDetail, AdminOrderSummary, AdminOrdersMeta } from "@/lib/admin/types";
import { pakistanWhatsapp, telUrl, whatsappUrl } from "@/lib/links";
import { formatRupees } from "@/lib/stock";

export const metadata: Metadata = { title: "Buyer" };

export default async function CustomerPage({ params }: PageProps<"/admin/customers/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  let customer: AdminCustomerDetail;
  let orders: { data: AdminOrderSummary[]; meta: AdminOrdersMeta };
  try {
    [customer, orders] = await Promise.all([
      adminApi<AdminCustomerDetail>(`/v1/admin/customers/${id}`),
      adminApiWithMeta<AdminOrderSummary[], AdminOrdersMeta>("/v1/admin/orders", { query: { customer_id: id } }),
    ]);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  const more = orders.meta.pagination.total - orders.data.length;

  return (
    <>
      <PageHeader
        back={{ href: "/admin/customers", label: "Buyers" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {customer.company_name}
            {customer.status === "blocked" ? <Pill tone="red">Blocked</Pill> : null}
            {!customer.email_verified ? <Pill tone="orange">Email not confirmed</Pill> : null}
          </span>
        }
        description={`${customer.contact_name} · ${customer.business_type_label} · ${customer.city}`}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-6 lg:col-span-2">
          <Panel title="Orders">
            {orders.data.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              <ul className="-my-3 divide-y">
                {orders.data.map((order) => (
                  <li key={order.id}>
                    <Link href={`/admin/orders/${order.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm hover:text-denim-600">
                      <span className="min-w-0">
                        <span className="font-mono font-medium">{order.order_no}</span>
                        <span className="ml-2 text-muted-foreground">
                          {formatDay(order.placed_at)} · {order.total_sets} {order.total_sets === 1 ? "set" : "sets"} · {order.styles.join(", ")}
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="tabular-nums">{formatRupees(order.total_cents)}</span>
                        <OrderStatusPill status={order.status} delivery={order.delivery} />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {more > 0 ? (
              <p className="mt-5 text-sm text-muted-foreground">
                {more} older {more === 1 ? "order is" : "orders are"} not shown.{" "}
                <Link href={`/admin/orders?q=${encodeURIComponent(customer.email)}`} className="font-medium text-denim-600 hover:underline">
                  See all in Orders
                </Link>
              </p>
            ) : null}
          </Panel>

          <Panel title="Addresses">
            {customer.addresses.length === 0 ? (
              <EmptyState title="No addresses yet">The buyer adds one at checkout when an order goes by cargo.</EmptyState>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {customer.addresses.map((address) => (
                  <address key={address.id} className="rounded-xl border p-4 text-sm leading-relaxed not-italic text-muted-foreground">
                    <span className="font-medium text-foreground">{address.company}</span>
                    {address.is_default ? <span className="ml-2 text-xs text-denim-600">Default</span> : null}
                    <br />
                    {address.contact_name}, {address.phone}
                    <br />
                    {address.line1}
                    {address.line2 ? `, ${address.line2}` : ""}
                    <br />
                    {address.city}
                    {address.postal_code ? ` ${address.postal_code}` : ""}
                  </address>
                ))}
              </div>
            )}
          </Panel>
        </div>

        <aside className="grid min-w-0 grid-cols-1 gap-6">
          <Panel title="Contact">
            <div className="grid gap-1.5 text-sm">
              <a href={`mailto:${customer.email}`} className="inline-flex items-center gap-1.5 break-all text-denim-600 hover:underline">
                <MailIcon className="size-4 shrink-0" /> {customer.email}
              </a>
              <a href={telUrl(customer.phone)} className="inline-flex items-center gap-1.5 text-denim-600 hover:underline">
                <PhoneIcon className="size-4 shrink-0" /> {customer.phone}
              </a>
              <a
                href={whatsappUrl(pakistanWhatsapp(customer.phone), `Hello ${customer.contact_name},`)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-denim-600 hover:underline"
              >
                WhatsApp {customer.phone}
              </a>
            </div>
            <dl className="mt-4 grid gap-1 text-xs text-muted-foreground">
              <div>Joined {formatDateTime(customer.created_at)}</div>
              <div>{customer.email_verified ? "Email confirmed" : "Email not confirmed yet (needed to order)"}</div>
              <div>{customer.last_login_at ? `Last login ${formatDateTime(customer.last_login_at)}` : "Never logged in since signing up"}</div>
            </dl>
          </Panel>

          <Panel title="Account" description="Blocking logs the buyer out everywhere and stops logins. Orders stay as they are.">
            <CustomerStatusForm key={`${customer.status}${customer.staff_notes}`} customer={customer} />
          </Panel>
        </aside>
      </div>
    </>
  );
}
