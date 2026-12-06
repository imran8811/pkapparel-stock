import Image from "next/image";
import Link from "next/link";
import { Download } from "lucide-react";
import { mediaSrc } from "@/lib/media";
import { STATUS_TONE, type Order, type OrderEvent, type OrderLine, type OrderStatus, type Payment } from "@/lib/account/types";
import { formatRupees, setContents, stockUrl } from "@/lib/stock";
import { cn } from "@/lib/utils";

/* Pieces of the order pages, shared by the buyer's account and the admin. */

export function StatusBadge({ status, label, className }: { status: OrderStatus; label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset", STATUS_TONE[status], className)}>
      {label}
    </span>
  );
}

/** "16 Oct 2026": a day (2026-10-16) as it is, or a moment (an ISO time) on Pakistan's calendar. */
export function shortDate(iso: string | null | undefined): string {
  if (!iso) return "";
  const day = /^\d{4}-\d{2}-\d{2}$/.test(iso);
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: day ? "UTC" : "Asia/Karachi" }).format(
    new Date(day ? `${iso}T00:00:00Z` : iso),
  );
}

/** "2 sets" or "1 set" */
export function setsText(sets: number): string {
  return `${sets} ${sets === 1 ? "set" : "sets"}`;
}

/** The price of a piece of a line: a set's price over its pieces. */
function piecePrice(line: OrderLine): number | null {
  return line.sets > 0 && line.qty > 0 ? Math.round((line.set_price_cents * line.sets) / line.qty) : null;
}

/** The sets of an order: each listing and colour, the set's sizes, the sets and their price. */
export function OrderLines({ lines, linkStyles = true }: { lines: OrderLine[]; linkStyles?: boolean }) {
  return (
    <ul className="divide-y divide-border">
      {lines.map((line) => {
        const piece = piecePrice(line);
        return (
          <li key={line.id} className="grid grid-cols-[3.5rem_minmax(0,1fr)] gap-4 py-4 first:pt-0 sm:grid-cols-[4rem_minmax(0,1fr)_auto]">
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-cotton-100">
              {line.image_path ? <Image src={mediaSrc(line.image_path)} alt="" fill sizes="64px" className="object-cover" /> : null}
            </div>
            <div className="min-w-0 text-sm">
              <p className="font-medium">
                {linkStyles ? (
                  <Link href={stockUrl(line.segment, line.style_slug)} className="hover:text-denim-600">
                    {line.style_name}
                  </Link>
                ) : (
                  line.style_name
                )}
                {line.style_no ? <span className="ml-2 font-mono text-xs text-muted-foreground">{line.style_no}</span> : null}
              </p>
              <p className="mt-0.5 flex items-center gap-2 text-muted-foreground">
                <span className="size-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ backgroundColor: line.color_hex ?? "#c8d8f4" }} />
                {line.color_name} <span className="font-mono text-xs">({line.color_code})</span>
              </p>
              {line.set_sizes.length > 0 ? <p className="mt-1.5 text-xs text-muted-foreground">Set: {setContents(line.set_sizes)}</p> : null}
            </div>
            <div className="col-start-2 text-sm sm:col-start-3 sm:text-right">
              <p className="tabular-nums">
                {setsText(line.sets)} × {formatRupees(line.set_price_cents)}
                <span className="block text-xs text-muted-foreground">
                  {line.qty} pcs{piece !== null ? ` · ${formatRupees(piece)} a piece` : ""}
                </span>
              </p>
              <p className="font-semibold tabular-nums">{formatRupees(line.line_cents)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** The order's total, paid in full before dispatch; the cargo is paid to the cargo company on arrival. */
export function OrderTotals({ order }: { order: Pick<Order, "amounts" | "total_sets" | "total_pcs" | "delivery" | "status"> }) {
  const { amounts } = order;
  return (
    <dl className="grid gap-2 text-sm">
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-muted-foreground">
          {setsText(order.total_sets)} ({order.total_pcs} pcs)
        </dt>
        <dd className="tabular-nums">{formatRupees(amounts.total_cents)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-4">
        <dt className="text-muted-foreground">{order.delivery === "cargo" ? "Cargo" : "Collection"}</dt>
        <dd className="text-right">{order.delivery === "cargo" ? "Paid to the cargo company on arrival" : "No charge"}</dd>
      </div>
      <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-border pt-3">
        <dt className="font-semibold">Total</dt>
        <dd className="font-heading text-xl font-semibold tabular-nums">{formatRupees(amounts.total_cents)}</dd>
      </div>
      {amounts.paid_cents > 0 ? (
        <div className="flex items-baseline justify-between gap-4 text-emerald-700">
          <dt>Paid</dt>
          <dd className="tabular-nums">{formatRupees(amounts.paid_cents)}</dd>
        </div>
      ) : null}
      {amounts.due_cents > 0 && amounts.paid_cents > 0 ? (
        <div className="flex items-baseline justify-between gap-4 font-medium">
          <dt>Left to pay</dt>
          <dd className="tabular-nums">{formatRupees(amounts.due_cents)}</dd>
        </div>
      ) : null}
      {order.status !== "cancelled" ? <p className="text-muted-foreground">Paid in full before dispatch.</p> : null}
    </dl>
  );
}

const PAYMENT_TONE: Record<Payment["status"], string> = {
  submitted: "text-amber-800 bg-amber-50",
  confirmed: "text-emerald-800 bg-emerald-50",
  rejected: "text-destructive bg-destructive/10",
};

/** The payments of an order, with a link to each receipt when `receiptHref` is given. */
export function PaymentList({ payments, receiptHref }: { payments: Payment[]; receiptHref?: (receiptNo: string) => string }) {
  if (payments.length === 0) return null;
  return (
    <ul className="grid gap-3">
      {payments.map((payment, index) => (
        <li key={index} className="rounded-2xl border border-border p-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium tabular-nums">{formatRupees(payment.amount_cents)}</p>
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", PAYMENT_TONE[payment.status])}>{payment.status_label}</span>
          </div>
          <p className="mt-1 text-muted-foreground">
            Transaction <span className="font-mono text-foreground">{payment.transaction_id}</span> · sent {shortDate(payment.transferred_on)} from {payment.payer_bank}
          </p>
          {payment.status === "confirmed" && payment.received_cents !== null && payment.received_cents !== payment.amount_cents ? (
            <p className="mt-1 text-muted-foreground">Received {formatRupees(payment.received_cents)}</p>
          ) : null}
          {payment.rejection_reason ? <p className="mt-2 text-destructive">Reason: {payment.rejection_reason}</p> : null}
          {payment.receipt_no ? (
            receiptHref ? (
              <a href={receiptHref(payment.receipt_no)} className="mt-2 inline-flex items-center gap-2 font-medium text-denim-600 hover:underline">
                <Download aria-hidden className="size-4" /> Receipt {payment.receipt_no} (PDF)
              </a>
            ) : (
              <p className="mt-2 text-emerald-700">Receipt {payment.receipt_no}</p>
            )
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** How a status change reads in the history. */
const STATUS_EVENT: Record<OrderStatus, string> = {
  awaiting_payment: "Waiting for the payment",
  payment_review: "Payment reported, being checked",
  confirmed: "Payment confirmed, the sets are taken out of stock for you",
  shipped: "Sent by cargo",
  delivered: "Delivered",
  cancelled: "Order cancelled",
};

function eventText(event: OrderEvent, delivery: Order["delivery"]): string {
  switch (event.type) {
    case "placed":
      return "Order placed";
    case "status":
      if (!event.to_status) return "Status updated";
      if (delivery === "pickup" && event.to_status === "delivered") return "Collected";
      return STATUS_EVENT[event.to_status];
    default:
      // payment_submitted, payment_confirmed, payment_rejected, and the notes and reminders staff see.
      return event.note ?? event.type;
  }
}

/** Status changes whose note is shown under them: the reason for a cancellation, a part payment, the cargo and bilty. */
const SHOW_NOTE_FOR: (OrderStatus | null)[] = ["cancelled", "awaiting_payment", "shipped"];

/** The order's history. Staff also see the private entries (notes, reminders) and who made each change. */
export function OrderTimeline({ events, delivery }: { events: OrderEvent[]; delivery: Order["delivery"] }) {
  return (
    <ol className="relative grid gap-4 border-l border-dashed border-border pl-5">
      {events.map((event) => (
        <li key={event.id} className="relative text-sm">
          <span aria-hidden className="absolute top-1.5 -left-[25px] size-2.5 rounded-full bg-denim-600 ring-4 ring-cotton-50" />
          <p className="font-medium">{eventText(event, delivery)}</p>
          {event.type === "status" && SHOW_NOTE_FOR.includes(event.to_status) && event.note ? <p className="text-muted-foreground">{event.note}</p> : null}
          {!event.is_public ? <p className="text-xs font-medium text-stitch-700">Only staff see this</p> : null}
          <p className="text-xs text-muted-foreground">
            {shortDate(event.created_at)}
            {event.staff_name ? ` · ${event.staff_name}` : ""}
          </p>
        </li>
      ))}
    </ol>
  );
}
