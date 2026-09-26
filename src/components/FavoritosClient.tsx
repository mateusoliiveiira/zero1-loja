"use client";

import Link from "next/link";
import { useFavorites } from "@/lib/favorites-context";
import { formatarPreco } from "@/lib/format";
import { IconeLixeira } from "@/components/icons";

export default function FavoritosClient() {
  const { favoritos, pronto, alternarFavorito } = useFavorites();

  return (
    <>
      <div className="pagina-header">
        <div className="container">
          <div className="breadcrumb">
            <a href="/">Início</a>
            <span>›</span>
            <span>Favoritos</span>
          </div>
          <h1>Seus favoritos</h1>
        </div>
      </div>

      <div className="container secao">
        {!pronto ? null : favoritos.length === 0 ? (
          <div className="carrinho-vazio">
            <h2>Você ainda não tem favoritos</h2>
            <p>Toque no coração de um produto para guardá-lo aqui.</p>
            <Link href="/produtos" className="btn btn-primario btn-lg">
              Ver catálogo
            </Link>
          </div>
        ) : (
          <div className="produtos-grid">
            {favoritos.map((f) => (
              <article className="produto-card" key={f.id}>
                <div className="produto-card-imagem">
                  <button
                    type="button"
                    onClick={() => alternarFavorito(f)}
                    aria-label="Remover dos favoritos"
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
                      color: "#fff",
                    }}
                  >
                    <IconeLixeira style={{ width: 16, height: 16 }} />
                  </button>
                  <Link href={`/produtos/${f.slug}`}>{f.imagem && <img src={f.imagem} alt={f.nome} />}</Link>
                </div>
                <div className="produto-card-corpo">
                  <h3 className="produto-card-nome">{f.nome}</h3>
                  <div className="produto-card-precos">
                    <span className="preco-atual">{formatarPreco(f.precoPromocional ?? f.preco)}</span>
                    {f.precoPromocional != null && <span className="preco-original">{formatarPreco(f.preco)}</span>}
                  </div>
                  <div className="produto-card-rodape">
                    <Link href={`/produtos/${f.slug}`} className="btn btn-primario" style={{ width: "100%" }}>
                      Ver produto
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
