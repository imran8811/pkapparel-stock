import type { Metadata } from "next";
import { PageHeader, Pill } from "@/components/admin/page-parts";
import { AddStaffButton, EditStaffButton, ResetPasswordButton } from "@/components/admin/staff-manager";
import { adminApi, getStaff } from "@/lib/admin/session";
import { formatRelative } from "@/lib/admin/time";
import type { StaffAccount } from "@/lib/admin/types";

export const metadata: Metadata = { title: "Staff accounts" };

export default async function StaffPage() {
  const [staff, accounts] = await Promise.all([getStaff(), adminApi<StaffAccount[]>("/v1/admin/staff")]);

  return (
    <>
      <PageHeader
        title="Staff accounts"
        description="Who can log in to the admin. Every account can do everything here. Switching an account off logs that person out at once."
        actions={<AddStaffButton />}
      />
      <ul className="overflow-hidden rounded-2xl border bg-white">
        {accounts.map((account) => (
          <li key={account.id} className="flex flex-wrap items-center gap-3 border-b px-4 py-3.5 last:border-b-0 sm:px-5">
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-medium">{account.name}</span>
                {account.id === staff.id ? <span className="text-xs text-muted-foreground">(you)</span> : null}
              </p>
              <p className="truncate text-sm text-muted-foreground">{account.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {account.is_active ? null : <Pill tone="muted">Off</Pill>}
              <span className="text-xs text-muted-foreground">{account.last_login_at ? `Last login ${formatRelative(account.last_login_at)}` : "Never logged in"}</span>
            </div>
            <div className="flex shrink-0 items-center">
              <EditStaffButton account={account} isSelf={account.id === staff.id} />
              {account.id !== staff.id ? <ResetPasswordButton id={account.id} name={account.name} /> : null}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
