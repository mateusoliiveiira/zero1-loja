import { notFound } from "next/navigation";
import Link from "next/link";
import { getOrderById } from "@/lib/repositories/orders";
import { formatarPreco } from "@/lib/format";
import StatusSelector from "@/components/admin/StatusSelector";

export const metadata = { title: "Detalhes do pedido" };

export default async function DetalhesPedidoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const pedido = await getOrderById(id);
  if (!pedido) notFound();

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Pedido #{pedido.numero}</h1>
          <p>Feito em {new Date(pedido.createdAt).toLocaleString("pt-BR")}</p>
        </div>
        <Link href="/admin/pedidos" className="btn btn-secundario">
          ← Voltar para pedidos
        </Link>
      </div>

      <div className="admin-cards">
        <div className="admin-card">
          <div className="admin-card-label">Cliente</div>
          <div className="admin-card-valor" style={{ fontSize: "1.1rem" }}>
            {pedido.nomeCliente}
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Telefone</div>
          <div className="admin-card-valor" style={{ fontSize: "1.1rem" }}>
            {pedido.telefoneCliente}
          </div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Total</div>
          <div className="admin-card-valor sucesso">{formatarPreco(pedido.total)}</div>
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-painel-titulo">
          <h2>Status do pedido</h2>
        </div>
        <StatusSelector id={pedido.id} statusAtual={pedido.status} />
      </div>

      <div className="admin-painel">
        <div className="admin-painel-titulo">
          <h2>Produtos</h2>
        </div>
        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Tamanho</th>
                <th>Cor</th>
                <th>Qtd.</th>
                <th>Preço unit.</th>
                <th>Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {pedido.itens.map((item) => (
                <tr key={item.id}>
                  <td>{item.nomeProduto}</td>
                  <td>{item.tamanho || "—"}</td>
                  <td>{item.cor || "—"}</td>
                  <td>{item.quantidade}</td>
                  <td>{formatarPreco(item.precoUnitario)}</td>
                  <td>{formatarPreco(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: 20, maxWidth: 320, marginLeft: "auto" }}>
          <div className="resumo-linha">
            <span>Subtotal</span>
            <strong>{formatarPreco(pedido.subtotal)}</strong>
          </div>
          {pedido.descontos > 0 && (
            <div className="resumo-linha">
              <span>Descontos</span>
              <strong>-{formatarPreco(pedido.descontos)}</strong>
            </div>
          )}
          <div className="resumo-total">
            <span>Total</span>
            <span className="preco-atual">{formatarPreco(pedido.total)}</span>
          </div>
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-painel-titulo">
          <h2>Entrega e observações</h2>
        </div>
        <p>
          <strong>Forma de recebimento:</strong> {pedido.tipoRecebimento === "ENTREGA" ? "Entrega" : "Retirada na loja"}
        </p>
        {pedido.observacao && (
          <p style={{ marginTop: 8 }}>
            <strong>Observação:</strong> {pedido.observacao}
          </p>
        )}
      </div>
    </>
  );
}
