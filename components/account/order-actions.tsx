"use client";

import { useState } from "react";
import { ActionForm, FormMessage, SubmitButton, TextAreaInput } from "@/components/forms/action-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cancelOrder } from "@/lib/account/actions/orders";

/** Cancel an order before anything is paid. */
export function CancelOrderButton({ orderNo }: { orderNo: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive">
          Cancel this order
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel order {orderNo}?</DialogTitle>
          <DialogDescription>Nothing has been paid yet, so you can cancel it here. Your cart is not restored.</DialogDescription>
        </DialogHeader>
        <ActionForm action={cancelOrder.bind(null, orderNo)} onSuccess={() => setOpen(false)} className="grid grid-cols-1 gap-4">
          <TextAreaInput label="Reason (optional)" name="reason" rows={3} placeholder="e.g. ordered the wrong colors" />
          <FormMessage />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Keep the order
            </Button>
            <SubmitButton variant="destructive" pendingLabel="Cancelling…">
              Cancel order
            </SubmitButton>
          </div>
        </ActionForm>
      </DialogContent>
    </Dialog>
  );
}
