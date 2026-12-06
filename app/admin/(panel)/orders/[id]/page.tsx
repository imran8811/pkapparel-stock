import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MailIcon, PaperclipIcon, PhoneIcon, ReceiptIcon } from "lucide-react";
import { NoteForm, OrderActions, PaymentReview } from "@/components/admin/order-manager";
import { OrderStatusPill, PageHeader, Panel, Pill } from "@/components/admin/page-parts";
import { OrderLines, OrderTimeline, OrderTotals, setsText } from "@/components/account/order-parts";
import { ApiError } from "@/lib/api";
import { BUSINESS_TYPES } from "@/lib/account/types";
import { adminApi } from "@/lib/admin/session";
import { ADMIN_TIME_ZONE, formatDateTime, formatDay } from "@/lib/admin/time";
import type { AdminOrder } from "@/lib/admin/types";
import { pakistanWhatsapp, telUrl, whatsappUrl } from "@/lib/links";
import { formatRupees } from "@/lib/stock";

export const metadata: Metadata = { title: "Order" };

export default async function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  let order: AdminOrder;
  try {
    order = await adminApi<AdminOrder>(`/v1/admin/orders/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
  // The page is rendered per request (it reads the staff session), so "today" is the current date in Lahore.
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: ADMIN_TIME_ZONE }).format(new Date());
  const { customer, address, amounts } = order;
  const business = BUSINESS_TYPES.find((type) => type.value === customer.business_type)?.label;
  const cargo = order.delivery === "cargo";
  const late = order.status === "confirmed" && order.dispatch_by !== null && order.dispatch_by < today;

  return (
    <>
      <PageHeader
        back={{ href: "/admin/orders", label: "Orders" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span className="font-mono">{order.order_no}</span>
            <OrderStatusPill status={order.status} delivery={order.delivery} />
          </span>
        }
        description={`Placed ${formatDateTime(order.placed_at)} · ${setsText(order.total_sets)} (${order.total_pcs} pcs) · ${formatRupees(amounts.total_cents)} · ${cargo ? `By cargo to ${address?.city ?? customer.city}` : "Collection"}`}
      />

      {order.status === "confirmed" && order.dispatch_by ? (
        <p className={late ? "mb-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive" : "mb-4 rounded-xl bg-denim-50 px-4 py-3 text-sm text-denim-800"}>
          {cargo ? "To send" : "To have ready for collection"} by {formatDay(order.dispatch_by)}
          {late ? ": late" : ""}.
        </p>
      ) : null}
      {order.pay_by ? (
        <p className="mb-4 rounded-xl bg-orange-50 px-4 py-3 text-sm text-stitch-700">
          Unpaid: the buyer has until {formatDay(order.pay_by)} to pay {formatRupees(amounts.due_cents)}.{" "}
          {order.status === "payment_review"
            ? "A reported payment is waiting to be checked."
            : amounts.paid_cents > 0
              ? "Part of it is paid, so the order is not cancelled automatically: cancel it here if the rest does not arrive."
              : "If no payment is reported by then, the order is cancelled automatically the next day."}
        </p>
      ) : null}

      <div className="mb-6">
        <OrderActions order={order} today={today} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-start">
        <div className="grid min-w-0 grid-cols-1 gap-6 lg:col-span-2">
          {order.payments.length > 0 ? (
            <Panel title="Payments" description="Check each payment against the account before confirming it. Confirming emails the buyer a receipt.">
              <ul className="grid gap-3">
                {order.payments.map((payment) => (
                  <li key={payment.id} className="rounded-xl border p-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-medium">
                        {formatRupees(payment.amount_cents)}
                        {payment.received_cents !== null && payment.received_cents !== payment.amount_cents ? (
                          <span className="font-normal text-muted-foreground"> · {formatRupees(payment.received_cents)} arrived</span>
                        ) : null}
                      </p>
                      <Pill tone={payment.status === "confirmed" ? "green" : payment.status === "rejected" ? "red" : "orange"}>{payment.status_label}</Pill>
                    </div>
                    <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2">
                      <Item label="Transaction ID" value={<span className="font-mono">{payment.transaction_id}</span>} />
                      <Item label="Sent on" value={formatDay(payment.transferred_on)} />
                      <Item label="Sent by" value={payment.payer_name} />
                      <Item label="Paid from" value={payment.payer_bank} />
                      <Item label={payment.recorded_by_staff ? "Recorded" : "Reported"} value={formatDateTime(payment.created_at)} />
                      {payment.received_on ? <Item label="Arrived on" value={formatDay(payment.received_on)} /> : null}
                      {payment.notes ? <Item label="Notes" value={payment.notes} /> : null}
                      {payment.rejection_reason ? <Item label="Rejected because" value={payment.rejection_reason} /> : null}
                    </dl>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                      {payment.has_slip ? (
                        <a href={`/admin/payments/${payment.id}/slip`} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-medium text-denim-600 hover:underline">
                          <PaperclipIcon className="size-4" /> {payment.slip_name ?? "Payment slip"}
                        </a>
                      ) : null}
                      {payment.receipt_no ? (
                        <a href={`/admin/payments/${payment.id}/receipt`} className="inline-flex items-center gap-1.5 font-medium text-denim-600 hover:underline">
                          <ReceiptIcon className="size-4" /> Receipt {payment.receipt_no}
                        </a>
                      ) : null}
                    </div>
                    {payment.status === "submitted" ? <PaymentReview payment={payment} dueCents={amounts.due_cents} today={today} /> : null}
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}

          <Panel title="Sets">
            <OrderLines lines={order.lines} />
          </Panel>

          {order.notes ? (
            <Panel title="Buyer's notes">
              <p className="text-sm whitespace-pre-line">{order.notes}</p>
            </Panel>
          ) : null}

          {order.cancel_reason ? (
            <Panel title="Cancelled">
              <p className="text-sm">
                {order.cancel_reason}
                {order.cancelled_at ? <span className="text-muted-foreground"> · {formatDateTime(order.cancelled_at)}</span> : null}
              </p>
            </Panel>
          ) : null}
        </div>

        <aside className="grid min-w-0 grid-cols-1 gap-6">
          <Panel title="Buyer">
            <p className="font-medium">{customer.company_name}</p>
            <p className="text-sm text-muted-foreground">
              {customer.contact_name}
              {business ? ` · ${business}` : ""} · {customer.city}
            </p>
            <div className="mt-3 grid gap-1 text-sm">
              <a
                href={`mailto:${customer.email}?subject=${encodeURIComponent(`Your order ${order.order_no}`)}`}
                className="inline-flex items-center gap-1.5 break-all text-denim-600 hover:underline"
              >
                <MailIcon className="size-4 shrink-0" /> {customer.email}
              </a>
              <a href={telUrl(customer.phone)} className="inline-flex items-center gap-1.5 text-denim-600 hover:underline">
                <PhoneIcon className="size-4 shrink-0" /> {customer.phone}
              </a>
              <a
                href={whatsappUrl(pakistanWhatsapp(customer.phone), `Hello ${customer.contact_name}, about your order ${order.order_no}:`)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-denim-600 hover:underline"
              >
                WhatsApp {customer.phone}
              </a>
            </div>
            {order.account ? (
              <p className="mt-3 text-xs text-muted-foreground">
                Account:{" "}
                <Link href={`/admin/customers/${order.account.id}`} className="text-denim-600 hover:underline">
                  {order.account.email}
                </Link>
                {order.account.status === "blocked" ? " (blocked)" : ""}
              </p>
            ) : null}
          </Panel>

          <Panel title="Totals">
            <OrderTotals order={order} />
          </Panel>

          <Panel title="Delivery">
            <p className="text-sm font-medium">{cargo ? "Cargo to the buyer's city, paid by the buyer on arrival" : "The buyer collects the order"}</p>
            {order.cargo_company ? <p className="mt-1 text-sm text-muted-foreground">Cargo company the buyer wants: {order.cargo_company}</p> : null}
            {address ? (
              <address className="mt-3 text-sm leading-relaxed not-italic text-muted-foreground">
                <span className="font-medium text-foreground">{address.company}</span>
                <br />
                {address.contact_name}, {address.phone}
                <br />
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""}
                <br />
                {address.city}
                {address.postal_code ? ` ${address.postal_code}` : ""}
              </address>
            ) : null}
            {order.shipment ? (
              <dl className="mt-4 grid gap-1 rounded-xl bg-cotton-50 p-3 text-sm">
                <Item label="Sent on" value={formatDay(order.shipment.shipped_on)} />
                <Item label="Cargo company" value={order.shipment.cargo_company} />
                {order.shipment.bilty_no ? <Item label="Bilty" value={<span className="font-mono">{order.shipment.bilty_no}</span>} /> : null}
                {order.shipment.note ? <Item label="Note" value={order.shipment.note} /> : null}
              </dl>
            ) : null}
          </Panel>

          <Panel title="History">
            <OrderTimeline events={order.events} delivery={order.delivery} />
            <div className="mt-5 border-t pt-4">
              <NoteForm orderId={order.id} />
            </div>
          </Panel>
        </aside>
      </div>
    </>
  );
}

function Item({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex min-w-0 gap-2">
      <dt className="shrink-0 text-muted-foreground">{label}:</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}
