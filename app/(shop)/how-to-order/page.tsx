import Link from "next/link";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/site/page-hero";
import { STOCK_WHATSAPP_MESSAGE } from "@/components/stock/stock-header";
import { StockSteps } from "@/components/stock/stock-steps";
import { Button } from "@/components/ui/button";
import { whatsappUrl } from "@/lib/links";
import { pageMetadata } from "@/lib/seo";
import { getSite } from "@/lib/site";
import { RETURN_DAYS } from "@/lib/stock";

export const metadata = pageMetadata({
  title: "How to order from stock",
  description: `Ordering jeans from our stock: sold by set, paid by bank transfer, JazzCash or Easypaisa, sent by cargo or collected, with returns within ${RETURN_DAYS} days.`,
  path: "/how-to-order",
});

const SECTIONS = [
  {
    title: "Sold by set",
    body: [
      "Every style is sold by set only. A set is the sizes shown on the style's page, with the pieces of each size, so you always get a full size run.",
      "Prices are per set. The page shows how many sets of each color are in stock right now.",
    ],
  },
  {
    title: "Ordering",
    body: [
      "Add the sets you want to your cart, then check out with a buyer account: your shop's name, your city and phone number. Confirm your email address once, with the link we send you.",
      "At checkout, choose cargo to your city or collection from us. We email you the order with the payment details.",
    ],
  },
  {
    title: "Payment",
    body: [
      "Pay the full amount by bank transfer, JazzCash or Easypaisa, then give us the transaction ID on your order page, with a photo of the slip if you have one.",
      "Your sets are taken out of stock for you once the payment is confirmed, and we email you a receipt. Unpaid orders are cancelled after a few days. If a color sells out before your payment arrives, we tell you straight away and refund what you paid for it.",
    ],
  },
  {
    title: "Cargo or collection",
    body: [
      "Once your order is paid, we book the cargo to your city and send it. You pay the cargo charges to the cargo company when the goods arrive.",
      "You can also collect your order from us yourself.",
    ],
  },
  {
    title: "Returns",
    body: [
      `If there is an issue with your order, such as a fault, a wrong size or a wrong color, tell us within ${RETURN_DAYS} days of receiving it and send us photos. We replace or refund the goods once we receive them back, unused and with their tags.`,
    ],
  },
] as const;

export default async function HowToOrderPage() {
  const site = await getSite();

  return (
    <>
      <PageHero
        eyebrow="Ordering from stock"
        title="How to order"
        intro="Choose your sets, order online, pay, and we send them by cargo."
        crumbs={[{ label: "How to order", href: "/how-to-order" }]}
        crumbRoot={{ label: "Stock", href: "/" }}
      />
      <section className="py-12 sm:py-16">
        <Container>
          <StockSteps />
          <div className="mt-16 grid max-w-3xl gap-10">
            {SECTIONS.map((section) => (
              <div key={section.title}>
                <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph} className="mt-3 leading-relaxed text-muted-foreground">
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/">See what is in stock</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/terms">Terms and returns</Link>
              </Button>
              {site.contact.whatsapp ? (
                <Button asChild variant="outline" size="lg">
                  <a href={whatsappUrl(site.contact.whatsapp, STOCK_WHATSAPP_MESSAGE)} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon className="size-4" /> Ask on WhatsApp
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
