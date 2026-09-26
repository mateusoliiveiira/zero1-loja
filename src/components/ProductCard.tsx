"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useFavorites } from "@/lib/favorites-context";
import { formatarPreco } from "@/lib/format";
import { IconeCarrinho, IconeCoracao, IconeOlho } from "@/components/icons";
import type { ProductCardData } from "@/types/product";

export default function ProductCard({ produto, novidade = false }: { produto: ProductCardData; novidade?: boolean }) {
  const { adicionarItem } = useCart();
  const { ehFavorito, alternarFavorito, pronto } = useFavorites();
  const [mensagem, setMensagem] = useState<string | null>(null);

  const emPromocao = produto.precoPromocional != null;
  const esgotado = produto.estoque <= 0;
  const favorito = pronto && ehFavorito(produto.id);

  function adicionarRapido(e: React.MouseEvent) {
    e.preventDefault();
    const tamanhoPadrao = produto.tamanhos.length ? produto.tamanhos[0] : null;
    const corPadrao = produto.cores.length ? produto.cores[0] : null;

    adicionarItem(
      {
        id: produto.id,
        nome: produto.nome,
        slug: produto.slug,
        imagem: produto.imagemPrincipal,
        preco: produto.preco,
        precoPromocional: produto.precoPromocional,
        tamanhos: produto.tamanhos,
        cores: produto.cores,
        estoque: produto.estoque,
      },
      tamanhoPadrao,
      corPadrao,
      1
    );

    const detalhes = [tamanhoPadrao ? `tam. ${tamanhoPadrao}` : null, corPadrao].filter(Boolean).join(" · ");
    setMensagem(
      `"${produto.nome}"${detalhes ? ` (${detalhes})` : ""} adicionado!` +
        (produto.tamanhos.length > 1 || produto.cores.length > 1 ? " Ajuste no carrinho se precisar." : "")
    );
    setTimeout(() => setMensagem(null), 2800);
  }

  function favoritar(e: React.MouseEvent) {
    e.preventDefault();
    alternarFavorito({
      id: produto.id,
      nome: produto.nome,
      slug: produto.slug,
      imagem: produto.imagemPrincipal,
      preco: produto.preco,
      precoPromocional: produto.precoPromocional,
    });
  }

  return (
    <article className="produto-card" data-id={produto.id}>
      <div className="produto-card-imagem">
        <div className="produto-card-badges">
          {novidade && <span className="badge badge-novidade">Novidade</span>}
          {emPromocao && <span className="badge badge-promocao">Promoção</span>}
        </div>
        {esgotado && <div className="produto-card-esgotado">Esgotado</div>}
        <button
          type="button"
          onClick={favoritar}
          aria-label={favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}
          className="produto-card-favorito"
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 2,
            background: "rgba(10,10,10,0.55)",
            border: "none",
            borderRadius: "50%",
            width: 34,
            height: 34,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: favorito ? "var(--dourado)" : "#fff",
          }}
        >
          <IconeCoracao style={{ width: 18, height: 18, fill: favorito ? "var(--dourado)" : "none" }} />
        </button>
        <Link href={`/produtos/${produto.slug}`} aria-label={`Ver ${produto.nome}`}>
          {produto.imagemPrincipal && <img src={produto.imagemPrincipal} alt={produto.nome} loading="lazy" />}
        </Link>
        <div className="produto-card-ver">
          <Link href={`/produtos/${produto.slug}`} className="btn btn-secundario" style={{ padding: "8px 18px", fontSize: "0.8rem" }}>
            <IconeOlho /> Ver produto
          </Link>
        </div>
      </div>
      <div className="produto-card-corpo">
        <span className="produto-card-categoria">{produto.categoriaNome}</span>
        <h3 className="produto-card-nome">{produto.nome}</h3>
        <div className="produto-card-precos">
          <span className="preco-atual">{formatarPreco(produto.precoPromocional ?? produto.preco)}</span>
          {emPromocao && <span className="preco-original">{formatarPreco(produto.preco)}</span>}
        </div>
        <div className="produto-card-rodape">
          <Link href={`/produtos/${produto.slug}`} className="btn btn-secundario">
            Ver produto
          </Link>
          <button className="btn btn-primario" onClick={adicionarRapido} disabled={esgotado}>
            <IconeCarrinho /> Adicionar
          </button>
        </div>
        {mensagem && (
          <p style={{ fontSize: "0.78rem", color: "var(--dourado-claro)", marginTop: 8 }}>{mensagem}</p>
        )}
      </div>
    </article>
  );
}
