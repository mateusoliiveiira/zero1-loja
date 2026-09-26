import { NextRequest, NextResponse } from "next/server";
import { listProducts, type ProductSort } from "@/lib/repositories/products";
import { toProductCardData } from "@/lib/product-mapper";

export const dynamic = "force-dynamic";

/**
 * Busca/filtros/ordenação do catálogo, resolvidos no servidor (banco de
 * dados) — usado pela página /produtos para refazer a busca a cada mudança
 * de filtro sem recarregar a página inteira.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;

  const categoria = params.get("categoria") || undefined;
  const busca = params.get("busca") || undefined;
  const tamanho = params.get("tamanho") || undefined;
  const cor = params.get("cor") || undefined;
  const marca = params.get("marca") || undefined;
  const precoMaxParam = params.get("precoMax");
  const ordenar = (params.get("ordenar") as ProductSort) || "recentes";
  const disponivel = params.get("disponivel") === "1";
  const somenteOfertas = params.get("ofertas") === "1";
  const page = params.get("page") ? parseInt(params.get("page")!, 10) : 1;

  const { produtos, total } = await listProducts({
    categoriaSlug: categoria,
    busca,
    tamanho,
    cor,
    marca,
    precoMax: precoMaxParam ? Number(precoMaxParam) : undefined,
    sort: ordenar,
    disponivel: disponivel || undefined,
    somenteOfertas: somenteOfertas || undefined,
    page,
    perPage: 24,
    ativoOnly: true,
  });

  return NextResponse.json({
    produtos: produtos.map(toProductCardData),
    total,
  });
}
