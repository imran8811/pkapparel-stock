import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MapPin, Truck } from "lucide-react";
import { CancelOrderButton } from "@/components/account/order-actions";
import { OrderLines, OrderTimeline, OrderTotals, PaymentList, StatusBadge, shortDate } from "@/components/account/order-parts";
import { panelClass } from "@/components/forms/styles";
import { StockOrderNotice } from "@/components/stock/stock-order-notice";
import { StockPaymentCard } from "@/components/stock/stock-payment-card";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { ORDER_NO } from "@/lib/account/download";
import { customerApi } from "@/lib/account/session";
import type { Order } from "@/lib/account/types";
import { privatePageMetadata } from "@/lib/seo";
import { formatRupees, stockOrderUrl } from "@/lib/stock";

export async function generateMetadata({ params }: PageProps<"/account/orders/[orderNo]">) {
  const { orderNo } = await params;
  return privatePageMetadata(`Order ${orderNo}`, stockOrderUrl(orderNo));
}

export default async function OrderPage({ params }: PageProps<"/account/orders/[orderNo]">) {
  const { orderNo } = await params;
  if (!ORDER_NO.test(orderNo)) notFound();
  let order: Order;
  try {
    order = await customerApi<Order>(`/v1/account/orders/${orderNo}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const { amounts, address } = order;
  const cargo = order.delivery === "cargo";

  return (
    <div className="grid grid-cols-1 gap-8">
      <div>
        <Link href="/account" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Your orders
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="font-mono text-3xl font-bold tracking-tight sm:text-4xl">{order.order_no}</h1>
          <StatusBadge status={order.status} label={order.status_label} />
        </div>
        <p className="mt-2 text-muted-foreground">Placed on {shortDate(order.placed_at)}</p>
      </div>

      <StockOrderNotice payBy={order.pay_by ? shortDate(order.pay_by) : null} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-6 lg:col-span-7">
          <section className={panelClass} aria-labelledby="sets">
            <h2 id="sets" className="text-lg font-semibold">
              Your sets
            </h2>
            <div className="mt-4">
              <OrderLines lines={order.lines} />
            </div>
            <div className="mt-2 border-t border-dashed pt-4">
              <OrderTotals order={order} />
            </div>
          </section>

          <section className={panelClass} aria-labelledby="delivery">
            <h2 id="delivery" className="flex items-center gap-2 text-lg font-semibold">
              {cargo ? <Truck aria-hidden className="size-5 text-denim-600" /> : <MapPin aria-hidden className="size-5 text-denim-600" />}
              {order.delivery_label}
            </h2>
            {cargo && address ? (
              <div className="mt-3 grid gap-1 text-sm">
                <p>
                  {address.company}, {address.contact_name} · {address.phone}
                </p>
                <p className="text-muted-foreground">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ""}, {address.city}
                  {address.postal_code ? ` ${address.postal_code}` : ""}
                </p>
                {order.cargo_company ? <p className="text-muted-foreground">Cargo company you asked for: {order.cargo_company}</p> : null}
                <p className="mt-2 text-muted-foreground">You pay the cargo charges to the cargo company when the goods arrive.</p>
              </div>
            ) : (
              <div className="mt-3 grid gap-1 text-sm">
                <p>{order.pickup?.address ?? "We send you the address when your order is ready."}</p>
                {order.pickup?.hours ? <p className="text-muted-foreground">{order.pickup.hours}</p> : null}
              </div>
            )}
            {order.shipment ? (
              <dl className="mt-4 grid gap-1.5 rounded-2xl bg-cotton-50 p-4 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Sent on</dt>
                  <dd>{shortDate(order.shipment.shipped_on)}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Cargo company</dt>
                  <dd>{order.shipment.cargo_company}</dd>
                </div>
                {order.shipment.bilty_no ? (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Bilty number</dt>
                    <dd className="font-mono">{order.shipment.bilty_no}</dd>
                  </div>
                ) : null}
                {order.shipment.note ? <p className="text-muted-foreground">{order.shipment.note}</p> : null}
              </dl>
            ) : order.dispatch_by && order.status === "confirmed" ? (
              <p className="mt-4 rounded-2xl bg-denim-50 px-4 py-3 text-sm text-denim-800">
                {cargo ? `We send your order by ${shortDate(order.dispatch_by)}.` : `Ready to collect by ${shortDate(order.dispatch_by)}.`}
              </p>
            ) : null}
          </section>

          <section className={panelClass} aria-labelledby="history">
            <h2 id="history" className="text-lg font-semibold">
              History
            </h2>
            <div className="mt-5">
              <OrderTimeline events={order.events} delivery={order.delivery} />
            </div>
          </section>
        </div>

        <aside className="grid min-w-0 grid-cols-1 gap-6 lg:col-span-5">
          {order.can_submit_payment ? (
            <section className="rounded-3xl border border-orange-200 bg-orange-50/50 p-6" aria-labelledby="pay">
              <h2 id="pay" className="text-sm text-muted-foreground">
                To pay now
              </h2>
              <p className="mt-1 font-heading text-3xl font-semibold tabular-nums">{formatRupees(amounts.due_cents)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Your sets are taken out of stock for you once the payment is confirmed.
                {order.pay_by
                  ? order.status === "awaiting_payment" && amounts.paid_cents === 0
                    ? ` Please pay by ${shortDate(order.pay_by)}: an order with no payment reported by then is cancelled.`
                    : ` Please pay by ${shortDate(order.pay_by)}.`
                  : ""}
              </p>
              <div className="mt-5">
                <StockPaymentCard payment={order.payment_details} reference={order.order_no} />
              </div>
              <Button asChild size="lg" className="mt-5 w-full">
                <Link href={stockOrderUrl(order.order_no, "confirm-payment")}>I have paid: confirm payment</Link>
              </Button>
            </section>
          ) : null}

          {order.payments.length > 0 ? (
            <section className={panelClass} aria-labelledby="payments">
              <h2 id="payments" className="text-lg font-semibold">
                Payments
              </h2>
              <div className="mt-4">
                <PaymentList payments={order.payments} receiptHref={(receiptNo) => `${stockOrderUrl(order.order_no)}/receipts/${receiptNo}`} />
              </div>
            </section>
          ) : null}

          {order.can_cancel ? (
            <div className="flex justify-end">
              <CancelOrderButton orderNo={order.order_no} />
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
