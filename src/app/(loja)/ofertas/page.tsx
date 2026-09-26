import type { Metadata } from "next";
import { listProducts } from "@/lib/repositories/products";
import { toProductCardData } from "@/lib/product-mapper";
import ProductCard from "@/components/ProductCard";

export const metadata: Metadata = {
  title: "Promoções",
  description: "Ofertas e promoções ZERO1 — peças streetwear com desconto por tempo limitado.",
};

export const dynamic = "force-dynamic";

export default async function OfertasPage() {
  const { produtos, total } = await listProducts({
    somenteOfertas: true,
    sort: "ofertas",
    perPage: 60,
    ativoOnly: true,
  });
  const produtosCard = produtos.map(toProductCardData);

  return (
    <>
      <div className="pagina-header">
        <div className="container">
          <div className="breadcrumb">
            <a href="/">Início</a>
            <span>›</span>
            <span>Promoções</span>
          </div>
          <h1>Promoções</h1>
        </div>
      </div>

      <div className="container secao">
        {total === 0 ? (
          <div className="grid-vazio">
            <strong>Nenhuma promoção no momento</strong>
            <p>Volte em breve — sempre temos novidades por aqui.</p>
          </div>
        ) : (
          <div className="produtos-grid">
            {produtosCard.map((p) => (
              <ProductCard key={p.id} produto={p} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
