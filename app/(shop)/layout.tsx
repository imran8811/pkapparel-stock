import { WhatsAppButton } from "@/components/layout/whatsapp-button";
import { GoogleAnalytics } from "@/components/site/google-analytics";
import { StockFooter } from "@/components/stock/stock-footer";
import { STOCK_WHATSAPP_MESSAGE, StockHeader } from "@/components/stock/stock-header";
import { getSite } from "@/lib/site";

/* The shop: ready men's and boys' jeans, sold by set to shops and wholesalers. Its title and description: app/layout.tsx. */

export default async function StockLayout({ children }: LayoutProps<"/">) {
  const site = await getSite();

  return (
    <>
      <StockHeader site={site} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <StockFooter site={site} />
      {site.contact.whatsapp ? <WhatsAppButton number={site.contact.whatsapp} message={STOCK_WHATSAPP_MESSAGE} /> : null}
      <GoogleAnalytics />
    </>
  );
}
