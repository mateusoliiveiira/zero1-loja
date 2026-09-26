import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductBySlug, listProducts } from "@/lib/repositories/products";
import { toProductCardData } from "@/lib/product-mapper";
import ProdutoDetalheClient from "@/components/ProdutoDetalheClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const produto = await getProductBySlug(slug);
  if (!produto) return { title: "Produto não encontrado" };

  return {
    title: produto.nome,
    description: produto.descricao.slice(0, 160),
    openGraph: {
      title: produto.nome,
      description: produto.descricao.slice(0, 160),
      images: produto.imagens.map((img) => img.url),
    },
  };
}

export default async function ProdutoPage({ params }: PageProps) {
  const { slug } = await params;
  const produto = await getProductBySlug(slug);
  if (!produto) notFound();

  const relacionadosRes = await listProducts({
    categoriaSlug: produto.categoria.slug,
    perPage: 5,
    ativoOnly: true,
  });
  const relacionados = relacionadosRes.produtos
    .filter((p) => p.id !== produto.id)
    .slice(0, 4)
    .map(toProductCardData);

  return (
    <ProdutoDetalheClient
      produto={{
        id: produto.id,
        nome: produto.nome,
        slug: produto.slug,
        descricao: produto.descricao,
        preco: produto.preco,
        precoPromocional: produto.precoPromocional,
        estoque: produto.estoque,
        tamanhos: produto.tamanhos,
        cores: produto.cores,
        categoriaNome: produto.categoria.nome,
        imagens: produto.imagens.map((img) => img.url),
      }}
      relacionados={relacionados}
    />
  );
}
