"use server";

import { refresh } from "next/cache";
import { ApiError } from "@/lib/api";
import { customerApi } from "@/lib/account/session";
import { errorState, failure, optional, success, text, type FormState } from "@/lib/forms";
import { stockOrderUrl } from "@/lib/stock";

/** The buyer cancels an order while nothing is paid or reported. */
export async function cancelOrder(orderNo: string, _previous: FormState, form: FormData): Promise<FormState> {
  try {
    await customerApi(`/v1/account/orders/${encodeURIComponent(orderNo)}/cancel`, { method: "POST", body: { reason: optional(form, "reason") } });
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return failure(error.message);
    return errorState(error);
  }
  refresh();
  return success("Your order was cancelled.");
}

/** Reports a payment (bank transfer, JazzCash or Easypaisa), with an optional slip (photo or PDF). */
export async function submitPayment(orderNo: string, _previous: FormState, form: FormData): Promise<FormState> {
  const amount = Number(text(form, "amount").replace(/^rs\.?/i, "").replace(/[,\s$]/g, ""));
  if (!Number.isFinite(amount) || amount <= 0) {
    return failure("Please check the highlighted fields.", { amount: "Enter the amount you sent in rupees, e.g. 41400" });
  }

  const body = new FormData();
  body.set("transaction_id", text(form, "transaction_id"));
  body.set("amount_cents", String(Math.round(amount * 100)));
  body.set("transferred_on", text(form, "transferred_on"));
  body.set("payer_name", text(form, "payer_name"));
  body.set("payer_bank", text(form, "payer_bank"));
  body.set("notes", text(form, "notes"));
  const slip = form.get("slip");
  if (slip instanceof File && slip.size > 0) {
    if (slip.size > 4 * 1024 * 1024) return failure("Please check the highlighted fields.", { slip: "The file is too large. The limit is 4 MB." });
    body.set("slip", slip, slip.name);
  }

  try {
    await customerApi(`/v1/account/orders/${encodeURIComponent(orderNo)}/payments`, { method: "POST", body, timeoutMs: 30_000 });
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return failure(error.message);
    if (error instanceof ApiError && error.status === 422) {
      // The form's field is "amount" (in rupees); the API checks "amount_cents" (in paisa).
      const { amount_cents: amountError, ...fields } = error.fields;
      return failure("Please check the highlighted fields.", amountError ? { ...fields, amount: amountError } : fields);
    }
    return errorState(error);
  }
  return { status: "success", redirectTo: `${stockOrderUrl(orderNo)}?payment=sent` };
}
