import Link from "next/link";
import { listOrders, ORDER_STATUSES, type OrderStatus } from "@/lib/repositories/orders";
import { formatarPreco } from "@/lib/format";
import StatusBadge from "@/components/admin/StatusBadge";

export const metadata = { title: "Pedidos" };

const LABEL_STATUS: Record<string, string> = {
  PENDENTE: "Pendente",
  CONFIRMADO: "Confirmado",
  EM_PREPARACAO: "Em preparação",
  PRONTO: "Pronto",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
};

export default async function AdminPedidosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const statusValido = status && ORDER_STATUSES.includes(status as OrderStatus) ? (status as OrderStatus) : undefined;

  const pedidos = await listOrders({ status: statusValido });

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Pedidos</h1>
          <p>{pedidos.length} pedido(s){statusValido ? ` com status "${LABEL_STATUS[statusValido]}"` : ""}.</p>
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-painel-titulo">
          <h2>Filtrar por status</h2>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
          <Link href="/admin/pedidos" className={`btn ${!statusValido ? "btn-primario" : "btn-secundario"}`}>
            Todos
          </Link>
          {ORDER_STATUSES.map((s) => (
            <Link
              key={s}
              href={`/admin/pedidos?status=${s}`}
              className={`btn ${statusValido === s ? "btn-primario" : "btn-secundario"}`}
            >
              {LABEL_STATUS[s]}
            </Link>
          ))}
        </div>

        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>#</th>
                <th>Cliente</th>
                <th>Telefone</th>
                <th>Total</th>
                <th>Status</th>
                <th>Data</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {pedidos.length === 0 && (
                <tr>
                  <td colSpan={7}>Nenhum pedido encontrado.</td>
                </tr>
              )}
              {pedidos.map((pedido) => (
                <tr key={pedido.id}>
                  <td>#{pedido.numero}</td>
                  <td>{pedido.nomeCliente}</td>
                  <td>{pedido.telefoneCliente}</td>
                  <td>{formatarPreco(pedido.total)}</td>
                  <td>
                    <StatusBadge status={pedido.status} />
                  </td>
                  <td>{new Date(pedido.createdAt).toLocaleString("pt-BR")}</td>
                  <td>
                    <Link href={`/admin/pedidos/${pedido.id}`} className="admin-btn-icone">
                      Ver detalhes
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
