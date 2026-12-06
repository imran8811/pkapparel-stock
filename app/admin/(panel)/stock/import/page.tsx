import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/page-parts";
import { StockImport } from "@/components/admin/stock-import";

export const metadata: Metadata = { title: "Import stock counts" };

export default async function StockImportPage() {

  return (
    <>
      <PageHeader
        back={{ href: "/admin/stock", label: "Stock" }}
        title="Import stock counts"
        description="Count the stock in Excel and bring the numbers back in one go. You see every change before anything is saved."
      />
      <StockImport />
    </>
  );
}
