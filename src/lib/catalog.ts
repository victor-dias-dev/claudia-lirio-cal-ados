import { sql } from "@/lib/db";

export type Product = {
  id: number;
  slug: string;
  name: string;
  description: string;
  category: string;
  color_name: string;
  color_hex: string;
  price_cents: number;
  kind: string;
  featured: boolean;
};

export type ProductWithStock = Product & {
  stock: { size: number; quantity: number }[];
};

export async function listProducts(category?: string): Promise<Product[]> {
  if (category) {
    return sql<Product>(
      "select id, slug, name, description, category, color_name, color_hex, price_cents, kind, featured from products where category = $1 order by featured desc, name",
      [category],
    );
  }
  return sql<Product>(
    "select id, slug, name, description, category, color_name, color_hex, price_cents, kind, featured from products order by featured desc, name",
  );
}

export async function listCategories(): Promise<string[]> {
  const rows = await sql<{ category: string }>("select distinct category from products order by category");
  return rows.map((row) => row.category);
}

export async function getProductBySlug(slug: string): Promise<ProductWithStock | null> {
  const products = await sql<Product>(
    "select id, slug, name, description, category, color_name, color_hex, price_cents, kind, featured from products where slug = $1",
    [slug],
  );
  const product = products[0];
  if (!product) return null;
  const stock = await sql<{ size: number; quantity: number }>(
    "select size, quantity from product_stock where product_id = $1 order by size",
    [product.id],
  );
  return { ...product, stock };
}

export async function getProductById(id: number): Promise<ProductWithStock | null> {
  const products = await sql<Product>(
    "select id, slug, name, description, category, color_name, color_hex, price_cents, kind, featured from products where id = $1",
    [id],
  );
  const product = products[0];
  if (!product) return null;
  const stock = await sql<{ size: number; quantity: number }>(
    "select size, quantity from product_stock where product_id = $1 order by size",
    [product.id],
  );
  return { ...product, stock };
}

export async function listProductsWithStock(): Promise<ProductWithStock[]> {
  const products = await listProducts();
  const stock = await sql<{ product_id: number; size: number; quantity: number }>(
    "select product_id, size, quantity from product_stock order by product_id, size",
  );
  return products.map((product) => ({
    ...product,
    stock: stock.filter((row) => row.product_id === product.id).map(({ size, quantity }) => ({ size, quantity })),
  }));
}
