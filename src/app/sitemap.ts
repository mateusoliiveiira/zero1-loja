import type { MetadataRoute } from "next";
import { listProducts } from "@/lib/repositories/products";
import { listCategories } from "@/lib/repositories/categories";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ produtos }, categorias] = await Promise.all([
    listProducts({ perPage: 1000, ativoOnly: true }),
    listCategories(),
  ]);

  const paginasEstaticas: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/produtos`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/ofertas`, changeFrequency: "daily", priority: 0.8 },
  ];

  const paginasCategorias: MetadataRoute.Sitemap = categorias.map((c) => ({
    url: `${SITE_URL}/produtos?categoria=${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const paginasProdutos: MetadataRoute.Sitemap = produtos.map((p) => ({
    url: `${SITE_URL}/produtos/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...paginasEstaticas, ...paginasCategorias, ...paginasProdutos];
}
