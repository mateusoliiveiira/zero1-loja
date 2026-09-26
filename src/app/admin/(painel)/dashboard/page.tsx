import Link from "next/link";
import { getDashboardMetrics, listOrders, ORDER_STATUSES } from "@/lib/repositories/orders";
import { listProducts, listLowStock, listOutOfStock } from "@/lib/repositories/products";
import { formatarPreco } from "@/lib/format";
import StatusBadge from "@/components/admin/StatusBadge";

export const metadata = { title: "Dashboard" };

const LABEL_STATUS: Record<string, string> = {
  PENDENTE: "Pendente",
  CONFIRMADO: "Confirmado",
  EM_PREPARACAO: "Em preparação",
  PRONTO: "Pronto",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
};

export default async function DashboardPage() {
  const [metrics, pedidosRecentes, produtosRecentes, estoqueBaixo, semEstoque] = await Promise.all([
    getDashboardMetrics(),
    listOrders(),
    listProducts({ ativoOnly: false, perPage: 5, sort: "recentes" }),
    listLowStock(),
    listOutOfStock(),
  ]);

  const ultimosPedidos = pedidosRecentes.slice(0, 6);

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Dashboard</h1>
          <p>Visão geral da loja em tempo real.</p>
        </div>
      </div>

      <div className="admin-cards">
        <div className="admin-card">
          <div className="admin-card-label">Total de pedidos</div>
          <div className="admin-card-valor">{metrics.totalPedidos}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Faturamento (exceto cancelados)</div>
          <div className="admin-card-valor sucesso">{formatarPreco(metrics.faturamentoTotal)}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Produtos cadastrados</div>
          <div className="admin-card-valor">{metrics.produtosCadastrados}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Sem estoque</div>
          <div className="admin-card-valor alerta">{metrics.produtosSemEstoque}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Estoque baixo</div>
          <div className="admin-card-valor alerta">{metrics.produtosEstoqueBaixo}</div>
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-painel-titulo">
          <h2>Pedidos por status</h2>
        </div>
        <div className="admin-cards" style={{ marginBottom: 0 }}>
          {ORDER_STATUSES.map((status) => (
            <div className="admin-card" key={status}>
              <div className="admin-card-label">{LABEL_STATUS[status]}</div>
              <div className="admin-card-valor">{metrics.pedidosPorStatus[status]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-painel-titulo">
          <h2>Pedidos recentes</h2>
          <Link href="/admin/pedidos" className="btn btn-secundario">
            Ver todos
          </Link>
        </div>
        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>#</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Status</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {ultimosPedidos.length === 0 && (
                <tr>
                  <td colSpan={5}>Nenhum pedido ainda.</td>
                </tr>
              )}
              {ultimosPedidos.map((pedido) => (
                <tr key={pedido.id}>
                  <td>
                    <Link href={`/admin/pedidos/${pedido.id}`}>#{pedido.numero}</Link>
                  </td>
                  <td>{pedido.nomeCliente}</td>
                  <td>{formatarPreco(pedido.total)}</td>
                  <td>
                    <StatusBadge status={pedido.status} />
                  </td>
                  <td>{new Date(pedido.createdAt).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-painel-titulo">
          <h2>Alertas de estoque</h2>
          <Link href="/admin/estoque" className="btn btn-secundario">
            Ver estoque completo
          </Link>
        </div>
        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Estoque</th>
                <th>Situação</th>
              </tr>
            </thead>
            <tbody>
              {[...semEstoque, ...estoqueBaixo].length === 0 && (
                <tr>
                  <td colSpan={3}>Nenhum alerta de estoque no momento.</td>
                </tr>
              )}
              {semEstoque.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{p.estoque}</td>
                  <td>
                    <span className="admin-estoque-zero">Sem estoque</span>
                  </td>
                </tr>
              ))}
              {estoqueBaixo.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{p.estoque}</td>
                  <td>
                    <span className="admin-estoque-baixo">Estoque baixo</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-painel-titulo">
          <h2>Produtos recentes</h2>
          <Link href="/admin/produtos" className="btn btn-secundario">
            Ver todos
          </Link>
        </div>
        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {produtosRecentes.produtos.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{formatarPreco(p.precoPromocional ?? p.preco)}</td>
                  <td>{p.estoque}</td>
                  <td>{p.ativo ? "Ativo" : "Inativo"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
