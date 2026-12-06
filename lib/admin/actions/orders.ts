"use server";

import { refresh, updateTag } from "next/cache";
import { ApiError } from "@/lib/api";
import { adminApi } from "@/lib/admin/session";
import { checked, errorState, failure, optional, success, text, type FormState } from "@/lib/admin/forms";

/* The order workflow in the admin: payments, cargo or collection, delivery, cancellation, notes. */

const toCents = (value: string): number | null => {
  const amount = Number(value.replace(/^rs\.?/i, "").replace(/[,\s]/g, ""));
  return value.trim() === "" || !Number.isFinite(amount) ? null : Math.round(amount * 100);
};

/**
 * Calls the API, refreshes the page and turns the result into a form message. `stockChanged`: the step can take sets
 * out of stock or put them back, so the shop's cached listings are refreshed too.
 */
async function run(
  path: string,
  body: unknown,
  message: string,
  { renames = {}, stockChanged = false }: { renames?: Record<string, string>; stockChanged?: boolean } = {},
): Promise<FormState> {
  try {
    await adminApi(path, { method: "POST", body, timeoutMs: 30_000 });
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return failure(error.message);
    const state = errorState(error);
    for (const [apiName, formName] of Object.entries(renames)) {
      if (state.fields?.[apiName]) state.fields[formName] = state.fields[apiName];
    }
    return state;
  }
  if (stockChanged) updateTag("stock");
  refresh();
  return success(message);
}

/* Payments */

export async function confirmPayment(paymentId: number, _previous: FormState, form: FormData): Promise<FormState> {
  const received = toCents(text(form, "received"));
  if (received === null || received <= 0) return failure("Please check the highlighted fields.", { received: "Enter the amount that arrived in rupees, e.g. 41400" });
  return run(
    `/v1/admin/payments/${paymentId}/confirm`,
    { received_cents: received, received_on: text(form, "received_on"), confirm_anyway: checked(form, "confirm_anyway") },
    "Payment confirmed. The receipt was emailed to the buyer.",
    { renames: { received_cents: "received" }, stockChanged: true },
  );
}

export async function rejectPayment(paymentId: number, _previous: FormState, form: FormData): Promise<FormState> {
  return run(`/v1/admin/payments/${paymentId}/reject`, { reason: text(form, "reason") }, "Payment rejected. The buyer was emailed the reason.");
}

export async function recordPayment(orderId: number, _previous: FormState, form: FormData): Promise<FormState> {
  const amount = toCents(text(form, "amount"));
  if (amount === null || amount <= 0) return failure("Please check the highlighted fields.", { amount: "Enter the amount that arrived in rupees, e.g. 41400" });
  return run(
    `/v1/admin/orders/${orderId}/payments`,
    {
      transaction_id: text(form, "transaction_id"),
      amount_cents: amount,
      transferred_on: text(form, "transferred_on"),
      received_on: optional(form, "received_on"),
      payer_name: text(form, "payer_name"),
      payer_bank: text(form, "payer_bank"),
      notes: optional(form, "notes"),
      confirm_anyway: checked(form, "confirm_anyway"),
    },
    "Payment recorded and confirmed. The receipt was emailed to the buyer.",
    { renames: { amount_cents: "amount" }, stockChanged: true },
  );
}

/* Order workflow */

/** A paid order's sets go back into stock. */
export async function cancelOrderAsStaff(orderId: number, _previous: FormState, form: FormData): Promise<FormState> {
  return run(`/v1/admin/orders/${orderId}/cancel`, { reason: text(form, "reason"), notify: checked(form, "notify") }, "The order was cancelled.", {
    stockChanged: true,
  });
}

export async function shipOrder(orderId: number, _previous: FormState, form: FormData): Promise<FormState> {
  return run(
    `/v1/admin/orders/${orderId}/ship`,
    {
      cargo_company: text(form, "cargo_company"),
      bilty_no: optional(form, "bilty_no"),
      shipped_on: text(form, "shipped_on"),
      note: optional(form, "note"),
    },
    "Marked as sent. The buyer was emailed the cargo details.",
  );
}

export async function deliverOrder(orderId: number): Promise<FormState> {
  return run(`/v1/admin/orders/${orderId}/deliver`, undefined, "Marked as delivered.");
}

/** An order the buyer collected. */
export async function markCollected(orderId: number): Promise<FormState> {
  return run(`/v1/admin/orders/${orderId}/collected`, undefined, "Marked as collected.");
}

export async function addOrderNote(orderId: number, _previous: FormState, form: FormData): Promise<FormState> {
  return run(`/v1/admin/orders/${orderId}/notes`, { note: text(form, "note") }, "Note added.");
}
