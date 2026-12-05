/* Buyer accounts and orders: the shapes the API returns, and labels shared by server and client components. */

import type { StockSetSize } from "@/lib/stock";

/** Who buys: a shop selling to shoppers, or a wholesaler selling to shops (the API's Customer::BUSINESS_TYPES). */
export const BUSINESS_TYPES = [
  { value: "retailer", label: "Shopkeeper" },
  { value: "wholesaler", label: "Wholesaler" },
] as const;

export type BusinessType = (typeof BUSINESS_TYPES)[number]["value"];

export type Customer = {
  id: number;
  email: string;
  email_verified: boolean;
  company_name: string;
  contact_name: string;
  business_type: BusinessType;
  business_type_label: string;
  city: string;
  phone: string;
  created_at: string;
};

/** A cargo address in the buyer's address book. */
export type Address = {
  id: number;
  company: string;
  contact_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  postal_code: string | null;
  is_default: boolean;
};

/** Cargo to the buyer's city (booked by us, the cargo paid on arrival) or collected by the buyer. */
export type Delivery = "cargo" | "pickup";

export type OrderStatus = "awaiting_payment" | "payment_review" | "confirmed" | "shipped" | "delivered" | "cancelled";

/** Paid in full before dispatch, in one or more payments. Nothing is due once cancelled. */
export type OrderAmounts = { total_cents: number; paid_cents: number; due_cents: number };

/** A colour of a listing: its sets (qty is the pieces), with the listing and colour as they were when ordered. */
export type OrderLine = {
  id: number;
  stock_color_id: number | null;
  style_no: string | null;
  style_name: string;
  style_slug: string;
  segment: string;
  product_type: string;
  color_code: string;
  color_name: string;
  color_hex: string | null;
  image_path: string | null;
  set_sizes: StockSetSize[];
  /** Pieces by size: the set's pieces times the sets. */
  size_qty: Record<string, number>;
  sets: number;
  qty: number;
  set_price_cents: number;
  line_cents: number;
};

export type PaymentStatus = "submitted" | "confirmed" | "rejected";

/** A payment the buyer reported (or staff recorded). */
export type Payment = {
  amount_cents: number;
  transaction_id: string;
  transferred_on: string;
  payer_name: string;
  payer_bank: string;
  has_slip: boolean;
  notes: string | null;
  status: PaymentStatus;
  status_label: string;
  rejection_reason: string | null;
  receipt_no: string | null;
  /** What actually arrived (confirmed payments; bank fees can make it less than reported). */
  received_cents: number | null;
  received_on: string | null;
  reviewed_at: string | null;
  created_at: string;
};

export type OrderEvent = {
  id: number;
  type: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus | null;
  note: string | null;
  actor_type: "customer" | "staff" | "system";
  /** Staff views only. */
  staff_name: string | null;
  is_public: boolean;
  created_at: string;
};

/** How a cargo order was sent: the cargo company and its receipt (bilty). */
export type Shipment = { cargo_company: string; bilty_no: string | null; shipped_on: string; note: string | null };

/** Where orders are paid: a bank account, JazzCash and Easypaisa (any of them). */
export type StockPaymentDetails = {
  bank_name: string | null;
  account_title: string | null;
  account_number: string | null;
  iban: string | null;
  jazzcash_name: string | null;
  jazzcash_number: string | null;
  easypaisa_name: string | null;
  easypaisa_number: string | null;
  notes: string | null;
};

/** Where and when an order is collected. */
export type Pickup = { address: string | null; hours: string | null };

/** The buyer's details as they were when ordering. */
export type OrderCustomer = {
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  city: string;
  business_type: BusinessType;
};

export type OrderAddress = Omit<Address, "id" | "is_default">;

export type Order = {
  order_no: string;
  status: OrderStatus;
  status_label: string;
  placed_at: string;
  currency: "PKR";
  delivery: Delivery;
  delivery_label: string;
  /** The cargo company the buyer would like us to use. */
  cargo_company: string | null;
  notes: string | null;
  customer: OrderCustomer;
  /** Where the cargo goes; null when the buyer collects. */
  address: OrderAddress | null;
  total_sets: number;
  total_pcs: number;
  lines: OrderLine[];
  amounts: OrderAmounts;
  payments: Payment[];
  events: OrderEvent[];
  can_submit_payment: boolean;
  can_cancel: boolean;
  /** Where to pay, while something is left to pay (buyer's view only). */
  payment_details: StockPaymentDetails | null;
  /** Orders the buyer collects. */
  pickup: Pickup | null;
  dispatch_days: number;
  /** Once paid: the day it should be sent or ready to collect. */
  dispatch_by: string | null;
  /** While unpaid: the last day to pay. An unpaid order is cancelled the day after. */
  pay_by: string | null;
  shipment: Shipment | null;
  confirmed_at: string | null;
  shipped_at: string | null;
  delivered_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
};

export type OrderSummary = {
  order_no: string;
  status: OrderStatus;
  status_label: string;
  placed_at: string;
  delivery: Delivery;
  delivery_label: string;
  total_sets: number;
  total_pcs: number;
  styles: string[];
  color_count: number;
  image_path: string | null;
  total_cents: number;
  due_cents: number;
};

/** meta.pagination of the API's lists. */
export type Pagination = { page: number; per_page: number; total: number; pages: number };

/** Badge colours per order status (Tailwind classes). */
export const STATUS_TONE: Record<OrderStatus, string> = {
  awaiting_payment: "bg-orange-50 text-stitch-700 ring-orange-200",
  payment_review: "bg-amber-50 text-amber-800 ring-amber-200",
  confirmed: "bg-denim-50 text-denim-700 ring-denim-200",
  shipped: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  delivered: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  cancelled: "bg-stone-100 text-stone-600 ring-stone-200",
};
