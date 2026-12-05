import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag } from "lucide-react";
import { AccountNotice, VerifyEmailBanner } from "@/components/account/account-notices";
import { StatusBadge, setsText, shortDate } from "@/components/account/order-parts";
import { panelClass } from "@/components/forms/styles";
import { Button } from "@/components/ui/button";
import { customerApiWithMeta, getCart, requireCustomer } from "@/lib/account/session";
import type { OrderSummary, Pagination } from "@/lib/account/types";
import { mediaSrc } from "@/lib/media";
import { privatePageMetadata } from "@/lib/seo";
import { formatRupees, stockOrderUrl } from "@/lib/stock";

export const metadata = privatePageMetadata("Your account", "/account");

export default async function AccountPage({ searchParams }: PageProps<"/account">) {
  const customer = await requireCustomer();
  const requested = Number((await searchParams).page);
  const page = Number.isInteger(requested) && requested > 1 ? requested : 1;
  const [{ data: orders, meta }, cart] = await Promise.all([
    customerApiWithMeta<OrderSummary[], { pagination: Pagination }>("/v1/account/orders", { query: { page } }),
    getCart(),
  ]);
  const { pagination } = meta;
  // Orders waiting for a payment are recent (unpaid ones are cancelled after a few days): the first page has them.
  const toPay = page === 1 ? orders.filter((order) => order.status === "awaiting_payment" && order.due_cents > 0) : [];

  return (
    <div className="grid grid-cols-1 gap-8">
      <div>
        <AccountNotice />
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Hello, {customer.contact_name.split(" ")[0]}</h1>
        <p className="mt-2 text-muted-foreground">
          {customer.company_name} · {customer.city} · {customer.phone}
        </p>
      </div>

      {!customer.email_verified ? <VerifyEmailBanner email={customer.email} /> : null}

      {toPay.length > 0 ? (
        <section aria-labelledby="to-pay" className="grid gap-3">
          <h2 id="to-pay" className="text-lg font-semibold">
            Waiting for your payment
          </h2>
          {toPay.map((order) => (
            <div key={order.order_no} className="flex flex-col gap-4 rounded-2xl border border-orange-200 bg-orange-50/60 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-medium">
                  Payment for <span className="font-mono">{order.order_no}</span>: <span className="tabular-nums">{formatRupees(order.due_cents)}</span>
                </p>
                <p className="mt-1 text-sm text-muted-foreground">Pay, then tell us the transaction ID. Your sets are taken out of stock for you once the payment is confirmed.</p>
              </div>
              <div className="flex shrink-0 flex-wrap gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link href={stockOrderUrl(order.order_no)}>Payment details</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href={stockOrderUrl(order.order_no, "confirm-payment")}>Confirm payment</Link>
                </Button>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {cart.line_count > 0 ? (
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-3 text-sm">
            <ShoppingBag aria-hidden className="size-5 text-denim-600" />
            Your cart has {setsText(cart.total_sets)} ({formatRupees(cart.total_cents)}).
          </p>
          <Button asChild size="sm">
            <Link href="/cart">
              Go to the cart <ArrowRight />
            </Link>
          </Button>
        </div>
      ) : null}

      <section aria-labelledby="orders" className={panelClass}>
        <h2 id="orders" className="text-lg font-semibold">
          Your orders
        </h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            No orders yet.{" "}
            <Link href="/" className="font-medium text-denim-600 hover:underline">
              See what is in stock
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {orders.map((order) => (
              <li key={order.order_no}>
                <Link href={stockOrderUrl(order.order_no)} className="flex items-center gap-4 py-4 hover:bg-cotton-50/60">
                  <div className="relative aspect-[3/4] w-12 shrink-0 overflow-hidden rounded-lg bg-cotton-100">
                    {order.image_path ? <Image src={mediaSrc(order.image_path)} alt="" fill sizes="48px" className="object-cover" /> : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-sm font-medium">{order.order_no}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {order.styles.join(", ")} · {setsText(order.total_sets)} · {shortDate(order.placed_at)}
                    </p>
                  </div>
                  <span className="hidden text-sm tabular-nums sm:block">{formatRupees(order.total_cents)}</span>
                  <StatusBadge status={order.status} label={order.status_label} />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {pagination.pages > 1 ? (
          <nav aria-label="Older and newer orders" className="mt-4 flex items-center justify-between gap-4 border-t border-border pt-4 text-sm">
            {page > 1 ? (
              <Link href={page === 2 ? "/account" : `/account?page=${page - 1}`} className="inline-flex items-center gap-1.5 font-medium text-denim-600 hover:underline">
                <ArrowLeft aria-hidden className="size-4" /> Newer orders
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted-foreground">
              Page {pagination.page} of {pagination.pages}
            </span>
            {page < pagination.pages ? (
              <Link href={`/account?page=${page + 1}`} className="inline-flex items-center gap-1.5 font-medium text-denim-600 hover:underline">
                Older orders <ArrowRight aria-hidden className="size-4" />
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}
      </section>
    </div>
  );
}
