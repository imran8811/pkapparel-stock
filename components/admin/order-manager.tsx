"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { CheckIcon, Loader2Icon, TruckIcon } from "lucide-react";
import { toast } from "sonner";
import { AdminForm, FormError, SubmitButton, SwitchField, TextAreaField, TextField } from "@/components/admin/form";
import { ItemDialog } from "@/components/admin/item-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  addOrderNote,
  cancelOrderAsStaff,
  confirmPayment,
  deliverOrder,
  markCollected,
  recordPayment,
  rejectPayment,
  shipOrder,
} from "@/lib/admin/actions/orders";
import type { FormState } from "@/lib/admin/form-state";
import type { AdminOrder, AdminPayment } from "@/lib/admin/types";
import { formatRupees } from "@/lib/stock";

/* The working parts of the admin order page. The API checks every step again. */

/** A button that asks for confirmation, then runs an action without form fields. */
export function ConfirmAction({
  label,
  title,
  description,
  confirmLabel,
  action,
  variant = "default",
  icon,
}: {
  label: string;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  action: () => Promise<FormState>;
  variant?: "default" | "outline" | "secondary" | "ghost";
  icon?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button type="button" size="sm" variant={variant}>
          {icon}
          {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Not now</AlertDialogCancel>
          <Button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                const result = await action();
                if (result.status === "success") {
                  if (result.message) toast.success(result.message);
                  setOpen(false);
                } else if (result.message) {
                  toast.error(result.message);
                }
              })
            }
          >
            {pending ? <Loader2Icon className="animate-spin" /> : null}
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** "Confirm the order (and take its sets out of stock) although less than the total has arrived." */
function ConfirmAnyway({ dueCents }: { dueCents: number }) {
  return (
    <SwitchField
      label="Confirm the order even if this does not cover the total"
      name="confirm_anyway"
      hint={`${formatRupees(dueCents)} is still due. Only when the rest is agreed, e.g. bank charges made it a little short. The sets are taken out of stock.`}
    />
  );
}

/** The next steps for this order, depending on its status and how it is delivered. */
export function OrderActions({ order, today }: { order: AdminOrder; today: string }) {
  const { amounts } = order;
  const paid = order.status === "confirmed";
  const canRecord = (order.status === "awaiting_payment" || order.status === "payment_review") && amounts.due_cents > 0;
  const canCancel = order.status === "awaiting_payment" || order.status === "payment_review" || order.status === "confirmed";

  return (
    <div className="flex flex-wrap gap-2">
      {paid && order.delivery === "cargo" ? (
        <ItemDialog
          title="Mark as sent by cargo"
          description="The buyer is emailed the cargo company and the bilty number."
          action={shipOrder.bind(null, order.id)}
          submitLabel="Mark as sent"
          trigger={
            <Button size="sm">
              <TruckIcon /> Mark as sent by cargo
            </Button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Cargo company"
              name="cargo_company"
              defaultValue={order.cargo_company ?? ""}
              placeholder="e.g. the cargo company you booked"
              hint={order.cargo_company ? "The one the buyer asked for." : undefined}
            />
            <TextField label="Sent on" name="shipped_on" type="date" defaultValue={today} max={today} />
            <TextField label="Bilty number" name="bilty_no" fieldClassName="sm:col-span-2" />
          </div>
          <TextAreaField label="Note for the buyer" name="note" rows={2} placeholder="e.g. 2 cartons, collect from the cargo office in Saddar" />
        </ItemDialog>
      ) : null}
      {paid && order.delivery === "pickup" ? (
        <ConfirmAction
          label="Mark as collected"
          icon={<CheckIcon />}
          title="Did the buyer collect this order?"
          description="The order is marked collected and the buyer gets a short thank-you email."
          confirmLabel="Collected"
          action={markCollected.bind(null, order.id)}
        />
      ) : null}
      {order.status === "shipped" ? (
        <ConfirmAction
          label="Mark as delivered"
          icon={<CheckIcon />}
          title="Mark this order as delivered?"
          description="Once the cargo has arrived. The buyer gets a short thank-you email."
          confirmLabel="Delivered"
          action={deliverOrder.bind(null, order.id)}
        />
      ) : null}
      {canRecord ? (
        <ItemDialog
          title="Record a payment"
          description="For a payment the buyer did not report on the website. It is confirmed at once and the receipt is emailed."
          action={recordPayment.bind(null, order.id)}
          submitLabel="Record and confirm"
          trigger={
            <Button size="sm" variant="outline">
              Record a payment
            </Button>
          }
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField label="Amount received (Rs)" name="amount" inputMode="decimal" defaultValue={String(Math.round(amounts.due_cents / 100))} />
            <TextField label="Transaction ID" name="transaction_id" />
            <TextField label="Sent on" name="transferred_on" type="date" defaultValue={today} max={today} />
            <TextField label="Arrived on" name="received_on" type="date" defaultValue={today} max={today} />
            <TextField label="Sent by" name="payer_name" defaultValue={order.customer.company_name} />
            <TextField label="Paid from (bank, JazzCash or Easypaisa)" name="payer_bank" />
          </div>
          <TextAreaField label="Notes" name="notes" rows={2} />
          <ConfirmAnyway dueCents={amounts.due_cents} />
        </ItemDialog>
      ) : null}
      {canCancel ? (
        <ItemDialog
          title="Cancel this order"
          description={
            amounts.paid_cents > 0
              ? `${formatRupees(amounts.paid_cents)} was paid: any refund is handled outside the website.${order.confirmed_at ? " Its sets go back into stock." : ""}`
              : "Nothing was paid yet."
          }
          action={cancelOrderAsStaff.bind(null, order.id)}
          submitLabel="Cancel order"
          trigger={
            <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10">
              Cancel order
            </Button>
          }
        >
          <TextAreaField label="Reason" name="reason" rows={3} hint="The buyer sees it when emailed." />
          <SwitchField label="Email the buyer" name="notify" defaultChecked />
        </ItemDialog>
      ) : null}
    </div>
  );
}

/** Confirm or reject a reported payment. Confirming the full amount takes the order's sets out of stock. */
export function PaymentReview({ payment, dueCents, today }: { payment: AdminPayment; dueCents: number; today: string }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      <ItemDialog
        title="Confirm this payment"
        description="Only after you see the money in the account. The buyer gets a receipt by email; once the order is paid in full, its sets are taken out of stock."
        action={confirmPayment.bind(null, payment.id)}
        submitLabel="Confirm payment"
        trigger={<Button size="sm">Confirm</Button>}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Amount that arrived (Rs)"
            name="received"
            inputMode="decimal"
            defaultValue={String(Math.round(payment.amount_cents / 100))}
            hint={`Reported: ${formatRupees(payment.amount_cents)}. Due: ${formatRupees(dueCents)}.`}
          />
          <TextField label="Arrived on" name="received_on" type="date" defaultValue={today} max={today} />
        </div>
        {payment.amount_cents < dueCents ? <ConfirmAnyway dueCents={dueCents} /> : null}
      </ItemDialog>
      <ItemDialog
        title="Reject this payment"
        description="The buyer is emailed the reason and can report the payment again."
        action={rejectPayment.bind(null, payment.id)}
        submitLabel="Reject payment"
        trigger={
          <Button size="sm" variant="outline">
            Reject
          </Button>
        }
      >
        <TextAreaField label="Reason" name="reason" rows={3} placeholder="e.g. The payment is not in our account yet" />
      </ItemDialog>
    </div>
  );
}

export function NoteForm({ orderId }: { orderId: number }) {
  const form = useRef<HTMLFormElement>(null);
  return (
    <AdminForm ref={form} action={addOrderNote.bind(null, orderId)} onSuccess={() => form.current?.reset()} className="grid grid-cols-1 gap-3">
      <TextAreaField label="Add a note for the team" name="note" rows={2} placeholder="Only staff see notes." />
      <div className="flex items-center gap-3">
        <SubmitButton size="sm" variant="secondary">
          Add note
        </SubmitButton>
        <FormError className="flex-1" />
      </div>
    </AdminForm>
  );
}
