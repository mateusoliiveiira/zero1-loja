"use client";

import Link from "next/link";
import { useCart, type CartItem } from "@/lib/cart-context";
import { formatarPreco } from "@/lib/format";
import { IconeLixeira } from "@/components/icons";

function SeletorVariacao({
  item,
  tipo,
  onChange,
}: {
  item: CartItem;
  tipo: "tamanho" | "cor";
  onChange: (valor: string) => void;
}) {
  const opcoes = tipo === "tamanho" ? item.tamanhosDisponiveis : item.coresDisponiveis;
  const valorAtual = tipo === "tamanho" ? item.tamanho : item.cor;

  if (!opcoes || opcoes.length <= 1) {
    return valorAtual ? (
      <span>
        {tipo === "tamanho" ? "Tam." : "Cor"}: <strong>{valorAtual}</strong>
      </span>
    ) : null;
  }

  return (
    <label>
      {tipo === "tamanho" ? "Tam." : "Cor"}:{" "}
      <select value={valorAtual ?? ""} onChange={(e) => onChange(e.target.value)}>
        {opcoes.map((op) => (
          <option key={op} value={op}>
            {op}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function CarrinhoClient() {
  const { itens, pronto, subtotal, totalItens, removerItem, atualizarQuantidade, atualizarVariacao } = useCart();

  return (
    <>
      <div className="pagina-header">
        <div className="container">
          <div className="breadcrumb">
            <a href="/">Início</a>
            <span>›</span>
            <span>Carrinho</span>
          </div>
          <h1>
            Seu carrinho <span style={{ color: "var(--dourado-claro)" }}>{pronto ? totalItens : 0}</span>
          </h1>
        </div>
      </div>

      <div className="container">
        {!pronto ? null : itens.length === 0 ? (
          <div className="carrinho-vazio">
            <h2>Seu carrinho está vazio</h2>
            <p>Explore nosso catálogo e encontre a próxima peça favorita.</p>
            <Link href="/produtos" className="btn btn-primario btn-lg">
              Ver catálogo
            </Link>
          </div>
        ) : (
          <div className="carrinho-layout">
            <div className="carrinho-lista">
              {itens.map((item) => (
                <div className="item-carrinho" key={item.chave}>
                  <div className="item-carrinho-imagem">
                    {item.imagem && <img src={item.imagem} alt={item.nome} />}
                  </div>
                  <div className="item-carrinho-info">
                    <div className="item-carrinho-topo">
                      <span className="item-carrinho-nome">{item.nome}</span>
                      <button
                        className="item-carrinho-remover"
                        onClick={() => removerItem(item.chave)}
                        aria-label="Remover item"
                      >
                        <IconeLixeira />
                      </button>
                    </div>
                    <div className="item-carrinho-variacoes">
                      <SeletorVariacao
                        item={item}
                        tipo="tamanho"
                        onChange={(v) => atualizarVariacao(item.chave, v, item.cor)}
                      />
                      <SeletorVariacao
                        item={item}
                        tipo="cor"
                        onChange={(v) => atualizarVariacao(item.chave, item.tamanho, v)}
                      />
                    </div>
                    <div className="item-carrinho-rodape">
                      <div className="seletor-quantidade pequeno">
                        <button
                          type="button"
                          onClick={() => atualizarQuantidade(item.chave, item.quantidade - 1)}
                          aria-label="Diminuir quantidade"
                        >
                          −
                        </button>
                        <span>{item.quantidade}</span>
                        <button
                          type="button"
                          onClick={() =>
                            atualizarQuantidade(item.chave, Math.min(item.estoque || 99, item.quantidade + 1))
                          }
                          aria-label="Aumentar quantidade"
                        >
                          +
                        </button>
                      </div>
                      <div className="item-carrinho-precos">
                        <span className="item-carrinho-subtotal">{formatarPreco(item.preco * item.quantidade)}</span>
                        <span className="item-carrinho-preco-unit">{formatarPreco(item.preco)} un.</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="resumo-lateral">
              <h2>Resumo do pedido</h2>
              <div className="resumo-linha">
                <span>Subtotal</span>
                <strong>{formatarPreco(subtotal)}</strong>
              </div>
              <div className="resumo-linha">
                <span>Recebimento</span>
                <strong>Retirada na loja</strong>
              </div>
              <div className="resumo-total">
                <span>Total</span>
                <span className="preco-atual">{formatarPreco(subtotal)}</span>
              </div>
              <Link href="/checkout" className="btn btn-primario btn-lg btn-bloco">
                Finalizar pedido
              </Link>
              <Link href="/produtos" className="btn btn-texto btn-bloco" style={{ justifyContent: "center", marginTop: 10 }}>
                ← Continuar comprando
              </Link>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}
