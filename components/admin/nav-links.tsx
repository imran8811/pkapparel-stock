"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BanknoteIcon,
  ChartColumnIcon,
  FileTextIcon,
  FolderTreeIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ReceiptTextIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UserIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: LucideIcon };

const SECTIONS: { title?: string; items: NavItem[] }[] = [
  { items: [{ href: "/admin", label: "Dashboard", icon: LayoutDashboardIcon }] },
  {
    title: "Sales",
    items: [
      { href: "/admin/orders", label: "Orders", icon: ReceiptTextIcon },
      { href: "/admin/payments", label: "Payments", icon: BanknoteIcon },
      { href: "/admin/customers", label: "Buyers", icon: UsersIcon },
    ],
  },
  {
    title: "Stock",
    items: [
      { href: "/admin/stock", label: "Listings", icon: PackageIcon },
      { href: "/admin/stock/categories", label: "Departments & categories", icon: FolderTreeIcon },
      { href: "/admin/stock/report", label: "Stock report", icon: ChartColumnIcon },
    ],
  },
  {
    title: "Website",
    items: [{ href: "/admin/pages", label: "Terms & privacy", icon: FileTextIcon }],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
      { href: "/admin/staff", label: "Staff accounts", icon: ShieldCheckIcon },
      { href: "/admin/account", label: "My account", icon: UserIcon },
    ],
  },
];

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  // The most specific item for the address: /admin/stock/report is the stock report, not the listings.
  const current = SECTIONS.flatMap((section) => section.items)
    .filter((item) => (item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(`${item.href}/`)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav aria-label="Admin" className="grid gap-5">
      {SECTIONS.map((section, index) => (
        <div key={section.title ?? index} className="grid gap-0.5">
          {section.title ? <p className="px-3 pb-1 font-mono text-[10px] tracking-[0.2em] text-cotton-50/60 uppercase">{section.title}</p> : null}
          {section.items.map((item) => {
            const active = item.href === current;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-cotton-50/75 transition-colors hover:bg-white/8 hover:text-white",
                  active && "bg-white/12 text-white shadow-[inset_3px_0_0_var(--color-stitch-500)]",
                )}
              >
                <item.icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
