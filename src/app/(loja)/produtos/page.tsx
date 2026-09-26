import type { Metadata } from "next";
import { listCategories } from "@/lib/repositories/categories";
import { listProducts, getProductFilterMetadata, type ProductSort } from "@/lib/repositories/products";
import { toProductCardData } from "@/lib/product-mapper";
import CatalogoClient from "@/components/CatalogoClient";

export const metadata: Metadata = {
  title: "Produtos",
  description: "Catálogo completo ZERO1: camisetas, calças, shorts, moletons, jaquetas e acessórios streetwear.",
};

interface PageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function ProdutosPage({ searchParams }: PageProps) {
  const sp = await searchParams;

  const categoria = first(sp.categoria);
  const busca = first(sp.busca);
  const tamanho = first(sp.tamanho);
  const cor = first(sp.cor);
  const marca = first(sp.marca);
  const precoMax = first(sp.precoMax);
  const ordenar = (first(sp.ordenar) as ProductSort) || "recentes";
  const disponivel = first(sp.disponivel) === "1";

  const [categorias, filtroMeta, resultado] = await Promise.all([
    listCategories(),
    getProductFilterMetadata(),
    listProducts({
      categoriaSlug: categoria,
      busca,
      tamanho,
      cor,
      marca,
      precoMax: precoMax ? Number(precoMax) : undefined,
      sort: ordenar,
      disponivel: disponivel || undefined,
      perPage: 24,
      ativoOnly: true,
    }),
  ]);

  return (
    <CatalogoClient
      categorias={categorias.map((c) => ({ nome: c.nome, slug: c.slug }))}
      filtroMeta={filtroMeta}
      produtosIniciais={resultado.produtos.map(toProductCardData)}
      totalInicial={resultado.total}
      filtrosIniciais={{ categoria, busca, tamanho, cor, marca, precoMax, ordenar, disponivel }}
    />
  );
}
