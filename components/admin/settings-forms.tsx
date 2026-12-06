"use client";

import type { ReactNode } from "react";
import { AdminForm, FormError, SubmitButton, TextField } from "@/components/admin/form";
import { Panel } from "@/components/admin/page-parts";
import { saveSettings } from "@/lib/admin/actions/settings";
import type { AdminSettings } from "@/lib/admin/types";

/** One form per group. Each is keyed by its saved values, so it shows fresh data after a save. */
export function SettingsForms({ settings }: { settings: AdminSettings }) {
  const { company, contact, stock, stock_payment: payment } = settings;

  return (
    <div className="grid gap-6">
      <Section id="contact" title="Contact" description="Shown in the header, footer and contact page, and in emails to buyers.">
        <AdminForm key={JSON.stringify(contact)} action={saveSettings.bind(null, "contact")} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Phone" name="phone" defaultValue={contact.phone ?? ""} placeholder="+92 3 000-911-000" />
            <TextField
              label="WhatsApp number"
              name="whatsapp"
              defaultValue={contact.whatsapp ?? ""}
              placeholder="923000911000"
              hint="With the country code, e.g. 923001234567. Leave empty to hide the WhatsApp buttons."
            />
            <TextField label="Email" name="email" type="email" defaultValue={contact.email ?? ""} />
          </div>
          <SaveRow />
        </AdminForm>
      </Section>

      <Section id="company" title="Company" description="The name in the footer and emails. The legal name and address are printed on payment receipts.">
        <AdminForm key={JSON.stringify(company)} action={saveSettings.bind(null, "company")} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Company name" name="name" defaultValue={company.name ?? ""} />
            <TextField label="Legal name" name="legal_name" defaultValue={company.legal_name ?? ""} placeholder="As registered, for receipts" />
            <TextField label="Address" name="address" defaultValue={company.address ?? ""} placeholder="e.g. 18-KM Ferozepur Road" fieldClassName="sm:col-span-2" />
            <TextField label="City" name="city" defaultValue={company.city ?? ""} />
            <TextField label="Post code" name="postal_code" defaultValue={company.postal_code ?? ""} placeholder="e.g. 54000" />
          </div>
          <SaveRow />
        </AdminForm>
      </Section>

      <Section id="orders" title="Order rules" description="Orders are paid in full before they go by cargo or are collected. Sets leave stock only once the payment is confirmed.">
        <AdminForm key={JSON.stringify(stock)} action={saveSettings.bind(null, "stock")} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <TextField label="Smallest order (sets)" name="min_sets_per_order" type="number" min={1} max={1000} defaultValue={stock.min_sets_per_order} />
            <TextField
              label="Send within (days)"
              name="dispatch_days"
              type="number"
              min={1}
              max={60}
              defaultValue={stock.dispatch_days}
              hint="After the payment is confirmed: by cargo, or ready to collect."
            />
            <TextField
              label="Days to pay"
              name="payment_days"
              type="number"
              min={1}
              max={60}
              defaultValue={stock.payment_days}
              hint="Counting the day the order is placed. The buyer is reminded after 2 days. An order with no payment reported by the last day is cancelled the next day."
            />
            <TextField
              label="Where buyers collect their orders"
              name="pickup_address"
              defaultValue={stock.pickup_address ?? ""}
              fieldClassName="sm:col-span-2"
              placeholder="e.g. Warehouse, street, area, city"
            />
            <TextField label="Collection times" name="pickup_hours" defaultValue={stock.pickup_hours ?? ""} placeholder="e.g. Mon–Sat, 10 am to 6 pm" />
          </div>
          <SaveRow />
        </AdminForm>
      </Section>

      <Section
        id="payment"
        title="Payment details"
        description="Where buyers pay: any of a bank account, JazzCash and Easypaisa. Private: shown only on orders with an amount due (order page and emails)."
      >
        <AdminForm key={JSON.stringify(payment)} action={saveSettings.bind(null, "stock_payment")} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Account title" name="account_title" defaultValue={payment.account_title ?? ""} />
            <TextField label="Bank" name="bank_name" defaultValue={payment.bank_name ?? ""} />
            <TextField label="Account number" name="account_number" defaultValue={payment.account_number ?? ""} />
            <TextField label="IBAN" name="iban" defaultValue={payment.iban ?? ""} placeholder="PK00 ABCD 0000 0000 0000 0000" />
            <TextField label="JazzCash account name" name="jazzcash_name" defaultValue={payment.jazzcash_name ?? ""} />
            <TextField label="JazzCash number" name="jazzcash_number" defaultValue={payment.jazzcash_number ?? ""} placeholder="03xx xxxxxxx" />
            <TextField label="Easypaisa account name" name="easypaisa_name" defaultValue={payment.easypaisa_name ?? ""} />
            <TextField label="Easypaisa number" name="easypaisa_number" defaultValue={payment.easypaisa_number ?? ""} placeholder="03xx xxxxxxx" />
            <TextField
              label="Note for buyers"
              name="notes"
              defaultValue={payment.notes ?? ""}
              fieldClassName="sm:col-span-2"
              placeholder="e.g. Write the order number in the payment description"
            />
          </div>
          <SaveRow />
        </AdminForm>
      </Section>
    </div>
  );
}

function Section({ id, title, description, children }: { id: string; title: string; description?: string; children: ReactNode }) {
  return (
    <div id={id} className="scroll-mt-20">
      <Panel title={title} description={description}>
        {children}
      </Panel>
    </div>
  );
}

function SaveRow() {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t pt-4">
      <SubmitButton size="sm">Save</SubmitButton>
      <FormError className="flex-1" />
    </div>
  );
}
