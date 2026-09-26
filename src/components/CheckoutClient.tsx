"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatarPreco } from "@/lib/format";
import { IconeWhatsApp } from "@/components/icons";

export default function CheckoutClient({ endereco, horario }: { endereco: string; horario: string }) {
  const { itens, pronto, subtotal, limparCarrinho } = useCart();

  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [observacao, setObservacao] = useState("");
  const [erros, setErros] = useState<{ nome?: boolean; telefone?: boolean }>({});
  const [enviando, setEnviando] = useState(false);
  const [erroGeral, setErroGeral] = useState<string | null>(null);
  const [pedidoEnviado, setPedidoEnviado] = useState<{ numero: number; total: number } | null>(null);

  async function finalizarPedido(e: React.FormEvent) {
    e.preventDefault();
    setErroGeral(null);

    const novosErros = {
      nome: !nome.trim(),
      telefone: !telefone.trim(),
    };
    setErros(novosErros);
    if (novosErros.nome || novosErros.telefone) {
      setErroGeral("Preencha todos os campos obrigatórios antes de continuar.");
      return;
    }

    setEnviando(true);
    try {
      const resposta = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nome.trim(),
          telefone: telefone.trim(),
          observacao: observacao.trim() || null,
          itens: itens.map((i) => ({
            productId: i.produtoId,
            tamanho: i.tamanho,
            cor: i.cor,
            quantidade: i.quantidade,
          })),
        }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setErroGeral(dados.erro || "Não foi possível concluir o pedido.");
        setEnviando(false);
        return;
      }

      window.open(dados.linkWhatsApp, "_blank", "noopener");
      limparCarrinho();
      setPedidoEnviado({ numero: dados.numeroPedido, total: dados.total });
    } catch {
      setErroGeral("Não foi possível conectar ao servidor. Verifique sua internet e tente novamente.");
      setEnviando(false);
    }
  }

  return (
    <>
      <div className="pagina-header">
        <div className="container">
          <div className="breadcrumb">
            <a href="/">Início</a>
            <span>›</span>
            <span>Finalizar pedido</span>
          </div>
          <h1>Finalizar pedido</h1>
        </div>
      </div>

      <div className="container">
        {pedidoEnviado ? (
          <div className="carrinho-vazio" data-pedido-enviado>
            <h2>Pedido #{pedidoEnviado.numero} enviado!</h2>
            <p>
              Total: <strong>{formatarPreco(pedidoEnviado.total)}</strong>
              <br />
              Confirme o pedido no WhatsApp que abrimos para você. Assim que a loja confirmar, é só combinar a
              retirada.
            </p>
            <Link href="/produtos" className="btn btn-primario btn-lg">
              Continuar comprando
            </Link>
          </div>
        ) : !pronto ? null : itens.length === 0 ? (
          <div className="carrinho-vazio" data-checkout-vazio>
            <h2>Seu carrinho está vazio</h2>
            <p>Adicione produtos ao carrinho antes de finalizar o pedido.</p>
            <Link href="/produtos" className="btn btn-primario btn-lg">
              Ver catálogo
            </Link>
          </div>
        ) : (
          <div data-checkout-conteudo>
            <div className="checkout-etapas">
              <div className="etapa-item ativa">
                <span className="etapa-numero">1</span> Seus dados
              </div>
              <div className="etapa-linha"></div>
              <div className="etapa-item ativa">
                <span className="etapa-numero">2</span> Retirada
              </div>
              <div className="etapa-linha"></div>
              <div className="etapa-item ativa">
                <span className="etapa-numero">3</span> Resumo
              </div>
            </div>

            <div className="checkout-layout">
              <div>
                <form onSubmit={finalizarPedido}>
                  <div className="checkout-secao">
                    <h2>
                      <span className="etapa-numero">1</span> Dados do cliente
                    </h2>

                    <div className={`campo${erros.nome ? " invalido" : ""}`}>
                      <label htmlFor="campo-nome">
                        Nome completo <span className="obrigatorio">*</span>
                      </label>
                      <input
                        type="text"
                        id="campo-nome"
                        placeholder="Seu nome completo"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                      />
                      <span className="campo-erro">Informe seu nome completo.</span>
                    </div>

                    <div className={`campo${erros.telefone ? " invalido" : ""}`}>
                      <label htmlFor="campo-telefone">
                        WhatsApp <span className="obrigatorio">*</span>
                      </label>
                      <input
                        type="tel"
                        id="campo-telefone"
                        placeholder="(18) 99999-9999"
                        value={telefone}
                        onChange={(e) => setTelefone(e.target.value)}
                      />
                      <span className="campo-erro">Informe seu número de WhatsApp.</span>
                    </div>

                    <div className="campo">
                      <label htmlFor="campo-observacao">Observação (opcional)</label>
                      <textarea
                        id="campo-observacao"
                        rows={3}
                        placeholder="Alguma observação sobre o pedido?"
                        value={observacao}
                        onChange={(e) => setObservacao(e.target.value)}
                        style={{
                          width: "100%",
                          background: "var(--preto-card)",
                          border: "1px solid var(--cinza-borda)",
                          borderRadius: "var(--raio)",
                          color: "var(--branco)",
                          padding: "12px 14px",
                          fontFamily: "inherit",
                          resize: "vertical",
                        }}
                      />
                    </div>
                  </div>

                  <div className="checkout-secao">
                    <h2>
                      <span className="etapa-numero">2</span> Como você vai receber
                    </h2>
                    <div className="aviso-retirada" style={{ display: "flex" }}>
                      <svg
                        className="icone"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        style={{ flexShrink: 0 }}
                      >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="16" x2="12" y2="12" />
                        <line x1="12" y1="8" x2="12.01" y2="8" />
                      </svg>
                      <span>
                        Retirada na loja: <strong>{endereco}</strong>. Horário: {horario}. Seu pedido será
                        separado após a confirmação pelo WhatsApp.
                      </span>
                    </div>
                  </div>

                  {erroGeral && (
                    <p style={{ color: "var(--erro)", marginBottom: 16 }}>{erroGeral}</p>
                  )}
                </form>
              </div>

              <aside>
                <div className="checkout-secao resumo-lateral">
                  <h2>
                    <span className="etapa-numero">3</span> Resumo do pedido
                  </h2>

                  <div>
                    {itens.map((item) => (
                      <div className="resumo-produto" key={item.chave}>
                        {item.imagem && <img src={item.imagem} alt={item.nome} />}
                        <div className="resumo-produto-info">
                          <div className="resumo-produto-nome">{item.nome}</div>
                          <div className="resumo-produto-variacao">
                            {item.tamanho ? `Tam.: ${item.tamanho}` : ""} {item.cor ? `· Cor: ${item.cor}` : ""} ·
                            Qtd.: {item.quantidade}
                          </div>
                        </div>
                        <div className="resumo-produto-preco">{formatarPreco(item.preco * item.quantidade)}</div>
                      </div>
                    ))}
                  </div>

                  <div className="resumo-linha" style={{ marginTop: 14 }}>
                    <span>Subtotal</span>
                    <strong>{formatarPreco(subtotal)}</strong>
                  </div>
                  <div className="resumo-total">
                    <span>Total</span>
                    <span className="preco-atual">{formatarPreco(subtotal)}</span>
                  </div>

                  <div className="resumo-recebimento">Retirada na loja — o preço e o estoque são conferidos novamente ao confirmar.</div>

                  <button
                    className="btn btn-whatsapp btn-lg btn-bloco checkout-final"
                    style={{ marginTop: 22 }}
                    onClick={finalizarPedido}
                    disabled={enviando}
                  >
                    <IconeWhatsApp />
                    {enviando ? "Enviando pedido..." : "Finalizar pedido pelo WhatsApp"}
                  </button>
                  <p style={{ fontSize: "0.78rem", color: "var(--cinza-texto)", marginTop: 12, textAlign: "center" }}>
                    Você será redirecionado ao WhatsApp com o pedido já preenchido para confirmar com a loja.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
