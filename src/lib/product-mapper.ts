import type { ProductWithRelations } from "@/lib/repositories/products";
import type { ProductCardData } from "@/types/product";

/** Converte um produto vindo do banco (com relações) no formato "leve" usado pelos cards. */
export function toProductCardData(produto: ProductWithRelations): ProductCardData {
  return {
    id: produto.id,
    nome: produto.nome,
    slug: produto.slug,
    preco: produto.preco,
    precoPromocional: produto.precoPromocional,
    estoque: produto.estoque,
    tamanhos: produto.tamanhos,
    cores: produto.cores,
    imagemPrincipal: produto.imagens[0]?.url ?? null,
    categoriaNome: produto.categoria.nome,
  };
}
