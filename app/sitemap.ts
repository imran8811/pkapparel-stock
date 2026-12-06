import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";
import { DEFAULT_STOCK_SEGMENT, stockUrl } from "@/lib/stock";
import { getStockDepartments, getStockStyles } from "@/lib/stock-catalog";

const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/how-to-order", priority: 0.6 },
  { path: "/contact", priority: 0.5 },
  { path: "/terms", priority: 0.2 },
  { path: "/privacy", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [styles, departments] = await Promise.all([getStockStyles(), getStockDepartments()]);

  return [
    ...PAGES.map((page) => ({ url: absoluteUrl(page.path), priority: page.priority })),
    // The departments with listings shown; the men's is the home page (listed above).
    ...departments
      .filter((department) => department.slug !== DEFAULT_STOCK_SEGMENT && department.styles > 0)
      .map((department) => ({ url: absoluteUrl(department.href), priority: 0.8 })),
    ...styles.map((style) => ({ url: absoluteUrl(stockUrl(style.segment, style.slug)), priority: 0.7 })),
  ];
}
