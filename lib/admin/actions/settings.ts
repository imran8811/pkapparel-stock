"use server";

import { refresh, updateTag } from "next/cache";
import { adminApi } from "@/lib/admin/session";
import { errorState, failure, number, optional, success, text, type FormState } from "@/lib/admin/forms";

/* The settings groups: the company and contact details (public, cached under the "site" tag), the order rules and the
   payment accounts (private, read by the checkout and order pages, which are never cached). */

const GROUPS = ["company", "contact", "stock", "stock_payment"] as const;
type Group = (typeof GROUPS)[number];

const PAYMENT_FIELDS = ["bank_name", "account_title", "account_number", "iban", "jazzcash_name", "jazzcash_number", "easypaisa_name", "easypaisa_number", "notes"];

function bodyFor(group: Group, form: FormData): Record<string, unknown> {
  switch (group) {
    case "company":
      return {
        name: text(form, "name"),
        legal_name: optional(form, "legal_name"),
        address: optional(form, "address"),
        city: text(form, "city"),
        postal_code: optional(form, "postal_code"),
      };
    case "contact":
      return { phone: text(form, "phone"), whatsapp: optional(form, "whatsapp"), email: text(form, "email") };
    case "stock":
      return {
        min_sets_per_order: number(form, "min_sets_per_order"),
        dispatch_days: number(form, "dispatch_days"),
        payment_days: number(form, "payment_days"),
        pickup_address: optional(form, "pickup_address"),
        pickup_hours: optional(form, "pickup_hours"),
      };
    case "stock_payment":
      return Object.fromEntries(PAYMENT_FIELDS.map((key) => [key, optional(form, key)]));
  }
}

const SAVED: Record<Group, string> = {
  company: "Company details saved. The website shows the change now.",
  contact: "Contact details saved. The website shows the change now.",
  stock: "Order rules saved. New orders follow them.",
  stock_payment: "Payment details saved. Buyers see them on orders with an amount due.",
};

export async function saveSettings(group: string, _previous: FormState, form: FormData): Promise<FormState> {
  if (!(GROUPS as readonly string[]).includes(group)) return failure("Unknown settings.");
  const settingsGroup = group as Group;

  try {
    await adminApi(`/v1/admin/settings/${settingsGroup}`, { method: "PUT", body: bodyFor(settingsGroup, form) });
  } catch (error) {
    return errorState(error);
  }
  if (settingsGroup === "company" || settingsGroup === "contact") updateTag("site");
  else refresh();
  return success(SAVED[settingsGroup]);
}
