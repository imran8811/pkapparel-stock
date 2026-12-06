import type { Delivery, OrderStatus } from "@/lib/account/types";
import type { StockReason } from "@/lib/admin/types";
import type { StockSpec } from "@/lib/stock";

/* Wording used across the admin. */

export type Tone = "blue" | "orange" | "green" | "red" | "muted" | "neutral";

/** How an order goes, in staff words (the API's delivery_label speaks to the buyer: "Cargo to your city"). */
export const DELIVERY_LABELS: Record<Delivery, string> = { cargo: "By cargo", pickup: "Collection" };

/** Order statuses for staff, in the order of the order's life. */
export const ORDER_STATUSES: Record<OrderStatus, { label: string; tone: Tone }> = {
  awaiting_payment: { label: "Awaiting payment", tone: "orange" },
  payment_review: { label: "Payment to check", tone: "red" },
  confirmed: { label: "Paid, to send", tone: "blue" },
  shipped: { label: "Sent by cargo", tone: "green" },
  delivered: { label: "Delivered", tone: "green" },
  cancelled: { label: "Cancelled", tone: "muted" },
};

/** An order's status for staff; one the buyer collects uses its own words once paid. */
export function orderStatus(status: OrderStatus, delivery: "cargo" | "pickup"): { label: string; tone: Tone } {
  if (delivery === "pickup" && status === "confirmed") return { label: "Paid, to hand over", tone: "blue" };
  if (delivery === "pickup" && status === "delivered") return { label: "Collected", tone: "green" };
  return ORDER_STATUSES[status];
}

/** Why a stock color's sets changed (stock history). */
export const STOCK_REASONS: Record<StockReason, string> = {
  received: "Received",
  returned: "Returned",
  sold: "Sold",
  damaged: "Damaged or lost",
  correction: "Count correction",
  cancelled: "Order cancelled",
};

/** The closures of styles with a fly (jeans, shorts, cargos, chinos), chosen from a dropdown in that order. */
export const FLY_CLOSURES = ["Zip fly", "Button fly"];

/** The type closes with a fly (its suggestions name one). Jackets, skirts and hoodies close differently and keep a text field. */
export const isFlyClosure = (spec: StockSpec) => spec.key === "closure" && spec.suggestions.includes(FLY_CLOSURES[0]);

/**
 * The closure dropdown, with the saved closure selected ("zip fly" selects "Zip fly").
 * A saved closure outside the list (e.g. "Elastic waist") is added to it, so saving the form keeps it.
 * `empty` adds a first choice that sends no closure, e.g. "Same as the style" for a color.
 */
export function closureSelect(saved: string | null | undefined, empty?: string) {
  const value = (saved ?? "").trim();
  const known = FLY_CLOSURES.find((closure) => closure.toLowerCase() === value.toLowerCase());
  const choices = value && !known ? [...FLY_CLOSURES, value] : FLY_CLOSURES;
  return {
    defaultValue: known ?? (value || (empty === undefined ? FLY_CLOSURES[0] : "")),
    options: [...(empty === undefined ? [] : [{ value: "", label: empty }]), ...choices.map((closure) => ({ value: closure, label: closure }))],
  };
}
