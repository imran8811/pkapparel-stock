import { Mail, MapPin, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { Container } from "@/components/layout/container";
import { PageHero } from "@/components/site/page-hero";
import { STOCK_WHATSAPP_MESSAGE } from "@/components/stock/stock-header";
import { telUrl, whatsappText, whatsappUrl } from "@/lib/links";
import { pageMetadata } from "@/lib/seo";
import { companyAddress, getSite } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Contact",
  description: "Questions about our stock, an order or a payment: WhatsApp, phone or email.",
  path: "/contact",
});

export default async function ContactPage() {
  const { company, contact } = await getSite();
  const address = companyAddress(company);
  const channels = [
    ...(contact.whatsapp
      ? [
          {
            icon: WhatsAppIcon,
            label: "WhatsApp",
            value: whatsappText({ phone: contact.phone, whatsapp: contact.whatsapp }),
            href: whatsappUrl(contact.whatsapp, STOCK_WHATSAPP_MESSAGE),
            external: true,
          },
        ]
      : []),
    { icon: Phone, label: "Phone", value: contact.phone, href: telUrl(contact.phone), external: false },
    { icon: Mail, label: "Email", value: contact.email, href: `mailto:${contact.email}`, external: false },
  ];

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to us"
        intro={`Ask what is ready, when a color is back, or about your order.${contact.whatsapp ? " WhatsApp is quickest." : ""}`}
        crumbs={[{ label: "Contact", href: "/contact" }]}
        crumbRoot={{ label: "Stock", href: "/" }}
      />
      <section className="py-12 sm:py-16">
        <Container className="grid gap-10 lg:grid-cols-2">
          <ul className="grid gap-3">
            {channels.map((channel) => (
              <li key={channel.label}>
                <a
                  href={channel.href}
                  {...(channel.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-white p-5 transition-colors hover:border-denim-300"
                >
                  <channel.icon aria-hidden className="size-5 shrink-0 text-denim-600" />
                  <span>
                    <span className="block text-sm text-muted-foreground">{channel.label}</span>
                    <span className="font-medium">{channel.value}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {address ? (
            <div className="flex content-start gap-4 self-start rounded-2xl bg-secondary p-5">
              <MapPin aria-hidden className="mt-0.5 size-5 shrink-0 text-denim-600" />
              <span>
                <span className="block font-medium">{company.legal_name ?? company.name}</span>
                <span className="text-muted-foreground">{address}</span>
              </span>
            </div>
          ) : null}
        </Container>
      </section>
    </>
  );
}
