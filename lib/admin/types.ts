/* Shapes returned by the admin API (/v1/admin/…). The buyer-side shapes live in lib/account/types.ts. */

import type { Address as BuyerAddress, Customer, Order, OrderSummary, Pagination, Payment, StockPaymentDetails } from "@/lib/account/types";
import type { Site } from "@/lib/site";
import type { StockSpec } from "@/lib/stock";

export type { Pagination };

/** A staff account. Every account can use the whole admin ("admin only": no roles). */
export type Staff = { id: number; name: string; email: string };

/** The staff list (Admin → Staff). */
export type StaffAccount = Staff & { is_active: boolean; last_login_at: string | null; created_at: string };

/** GET /v1/admin/dashboard */
export type Dashboard = {
  orders: {
    /** Payments buyers reported, waiting for staff. */
    payments_to_check: number;
    /** Unpaid orders: waiting for a payment, or for staff to check one. */
    awaiting_payment: number;
    /** Paid orders to send or to hand over. */
    to_send: number;
    /** Paid orders waiting longer than the days to send them. */
    late: number;
    shipped: number;
  };
  customers: { total: number; new_30_days: number };
  stock: { listings_shown: number; colors_sold_out: number; sets_in_stock: number; value_cents: number };
  latest_orders: AdminOrderSummary[];
};

export type PageSummary = { slug: string; title: string; is_published: boolean; updated_at: string };

export type Page = PageSummary & { body_html: string; seo_title: string | null; seo_description: string | null };

/** The order rules: the smallest order, the days to send a paid order and to pay, and where buyers collect. */
export type StockSettings = {
  min_sets_per_order: number;
  dispatch_days: number;
  payment_days: number;
  pickup_address: string | null;
  pickup_hours: string | null;
};

/** GET /v1/admin/settings: every group, with the API's defaults where nothing is saved yet. */
export type AdminSettings = {
  company: Site["company"];
  contact: Site["contact"];
  /** Private: the order rules. */
  stock: StockSettings;
  /** Private: shown to buyers only on orders with an amount due. */
  stock_payment: StockPaymentDetails;
};

export type Upload = { path: string; width: number; height: number; size: number };

/* ----- Orders, payments and buyers ----- */

export type AdminOrderSummary = OrderSummary & {
  id: number;
  customer_id: number;
  company_name: string;
  city: string;
};

export type AdminPayment = Payment & {
  id: number;
  slip_name: string | null;
  /** The staff member who confirmed or rejected it. */
  reviewed_by: number | null;
  /** Entered by staff ("Record a payment"), not reported by the buyer. */
  recorded_by_staff: boolean;
};

export type AdminOrder = Omit<Order, "payments"> & {
  id: number;
  customer_id: number;
  payments: AdminPayment[];
  /** The buyer's account as it is now (the order keeps its own copy of the details); null once deleted. */
  account: { id: number; email: string; status: "active" | "blocked"; email_verified: boolean } | null;
};

/** GET /v1/admin/orders: meta. */
export type AdminOrdersMeta = { pagination: Pagination; counts: Record<Order["status"], number>; payments_to_check: number };

/** A payment in the queue (GET /v1/admin/payments), with its order. */
export type AdminPaymentItem = AdminPayment & {
  order: { id: number; order_no: string; status: Order["status"]; company_name: string; city: string; total_cents: number; paid_cents: number; due_cents: number };
};

export type AdminCustomer = Customer & {
  status: "active" | "blocked";
  staff_notes: string | null;
  last_login_at: string | null;
};

/** The buyers list: with their orders (not cancelled) and what they came to. */
export type AdminCustomerRow = AdminCustomer & { orders: number; total_cents: number };

export type AdminCustomerDetail = AdminCustomer & { addresses: BuyerAddress[] };

/* ----- Stock: ready clothes sold by set, by department and category (amounts in paisa, rupees × 100) ----- */

/** A listing is shown only when active (and a colour with a photo is shown); drafts and archived ones are hidden. */
export type ListingStatus = "draft" | "active" | "archived";

/** A stock department (Men, Women, Boys…) with the number of listings in it, whatever their status. */
export type AdminStockDepartment = {
  id: number;
  /** Its web address (/{slug}): made from the name when it is added, never changed. */
  slug: string;
  name: string;
  sort_order: number;
  styles: number;
};

/** A stock category (Jeans, Cotton pants…): its listings have the specs of a product type (`product_type`). */
export type AdminStockCategory = AdminStockDepartment & { product_type: string };

/** A category in the listing form, with the specs its listings have (those of its product type, then the label). */
export type StockFormCategory = AdminStockCategory & { specs: StockSpec[] };

export type AdminStockStyleSummary = {
  id: number;
  slug: string;
  name: string;
  style_no: string | null;
  /** The slugs of its department and category, and their names. */
  segment: string;
  category: string;
  department_name: string;
  category_name: string;
  /** Prices are per piece; a set costs its pieces times this (set_price_cents). 0: no price yet. */
  piece_price_cents: number;
  set_price_cents: number;
  set_pieces: number;
  status: ListingStatus;
  is_featured: boolean;
  color_count: number;
  /** Sets of the active colors. */
  sets_in_stock: number;
  /** The listing's color: each listing is one color (null until it is added). */
  color_name: string | null;
  color_code: string | null;
  color_hex: string | null;
  thumbnail: string | null;
  /** The date added: the list is newest first. */
  created_at: string;
  updated_at: string;
};

export type AdminStockColor = {
  id: number;
  style_id: number;
  code: string;
  name: string;
  slug: string;
  hex: string | null;
  sets_in_stock: number;
  is_active: boolean;
  sort_order: number;
  images: { path: string; alt: string; width: number; height: number }[];
};

export type AdminStockStyle = {
  id: number;
  slug: string;
  name: string;
  style_no: string | null;
  segment: string;
  category: string;
  department_name: string;
  category_name: string;
  /** Its category's product type, whose specs it has. */
  product_type: string;
  /** The specs of its category by key; null when not set. */
  specs: Record<string, string | null>;
  description_html: string;
  set_sizes: { size: string; pcs: number }[];
  set_pieces: number;
  /** Prices are per piece; a set costs its pieces times this (set_price_cents). 0: no price yet. */
  piece_price_cents: number;
  set_price_cents: number;
  seo_title: string | null;
  seo_description: string | null;
  status: ListingStatus;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  colors: AdminStockColor[];
  sets_in_stock: number;
};

/** A stock count file read by the API: what it changes (applied, or only previewed) and its problems. */
export type StockImportResult = {
  changes: { line: number; code: string; style: string; color: string; from: number; to: number }[];
  unchanged: number;
  errors: { line: number; message: string }[];
  applied: boolean;
};

/** A new listing read from a file; `id` once it is created. `specs`: how many specifications the line fills in. */
export type StockListingImportRow = {
  line: number;
  id: number | null;
  name: string;
  style_no: string | null;
  segment: string;
  category: string;
  department_name: string;
  category_name: string;
  slug: string;
  color: string;
  code: string;
  hex: string | null;
  set_sizes: { size: string; pcs: number }[];
  set_pieces: number;
  piece_price_cents: number;
  set_price_cents: number;
  sets_in_stock: number;
  specs: number;
};

export type StockListingImportResult = { listings: StockListingImportRow[]; errors: { line: number; message: string }[]; applied: boolean };

export type StockReportRow = {
  style_id: number;
  style_name: string;
  style_no: string | null;
  segment: string;
  category: string;
  department_name: string;
  category_name: string;
  shown: boolean;
  code: string;
  color: string;
  set_price_cents: number;
  sets_in_stock: number;
  value_cents: number;
  /** In the period, less the sets of orders cancelled after payment. */
  sold_sets: number;
  sold_cents: number;
  received_sets: number;
  returned_sets: number;
};

export type StockReport = {
  days: number;
  since: string;
  rows: StockReportRow[];
  totals: { sets_in_stock: number; value_cents: number; sold_sets: number; sold_cents: number; received_sets: number; returned_sets: number };
};

/** "cancelled": a paid order was cancelled and its sets went back (recorded by the API, not chosen by staff). */
export type StockReason = "received" | "returned" | "sold" | "damaged" | "correction" | "cancelled";

export type AdminStockMovement = {
  id: number;
  style_id: number;
  style_name: string;
  color_id: number;
  color_code: string;
  color_name: string;
  /** Positive for sets added, negative for sets taken out. */
  change_sets: number;
  sets_after: number;
  reason: StockReason;
  note: string | null;
  order_id: number | null;
  staff_name: string | null;
  created_at: string;
};
