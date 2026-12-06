import "server-only";
import { adminApi } from "@/lib/admin/session";
import type { AdminStockCategory, AdminStockDepartment, StockFormCategory } from "@/lib/admin/types";
import { stockSpecs, type StockProductType } from "@/lib/stock";

/**
 * The stock departments and categories (with the number of listings in each), each category with the specs its
 * listings have, and the product types a category can take its specs from (those sold in waist sizes, as every set is).
 */
export async function getStockSectionsAdmin(): Promise<{ departments: AdminStockDepartment[]; categories: StockFormCategory[]; types: StockProductType[] }> {
  const [departments, categories, types] = await Promise.all([
    adminApi<AdminStockDepartment[]>("/v1/admin/stock/departments"),
    adminApi<AdminStockCategory[]>("/v1/admin/stock/categories"),
    adminApi<StockProductType[]>("/v1/admin/stock/product-types"),
  ]);
  return { departments, categories: categories.map((category) => ({ ...category, specs: stockSpecs(types, category.product_type) })), types };
}
