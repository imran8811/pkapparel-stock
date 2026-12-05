"use server";

import { refresh } from "next/cache";
import { customerApi } from "@/lib/account/session";
import { errorState, failure, optional, success, text, type FormState } from "@/lib/forms";

/** The account's details: shop, contact, city, phone, business type and email (a new email is confirmed again). */
export async function updateProfile(_previous: FormState, form: FormData): Promise<FormState> {
  try {
    await customerApi("/v1/account", {
      method: "PUT",
      body: {
        email: text(form, "email"),
        company_name: text(form, "company_name"),
        contact_name: text(form, "contact_name"),
        business_type: text(form, "business_type"),
        city: text(form, "city"),
        phone: text(form, "phone"),
        current_password: optional(form, "current_password"),
      },
    });
  } catch (error) {
    return errorState(error);
  }
  refresh();
  return success("Your details are saved.");
}

export async function changePassword(_previous: FormState, form: FormData): Promise<FormState> {
  const password = text(form, "password");
  if (password !== text(form, "password_confirmation")) {
    return failure("Please check the highlighted fields.", { password_confirmation: "The two new passwords do not match." });
  }
  try {
    await customerApi("/v1/account/password", { method: "PUT", body: { current_password: text(form, "current_password"), password } });
  } catch (error) {
    return errorState(error);
  }
  return success("Password changed. You were logged out on your other devices.");
}
