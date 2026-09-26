import { listCustomersWithStats } from "@/lib/repositories/customers";
import { formatarPreco } from "@/lib/format";

export const metadata = { title: "Clientes" };

export default async function AdminClientesPage() {
  const clientes = await listCustomersWithStats();

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Clientes</h1>
          <p>{clientes.length} cliente(s) — cadastrados automaticamente a partir dos pedidos.</p>
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Telefone</th>
                <th>Pedidos</th>
                <th>Total gasto</th>
                <th>Último pedido</th>
              </tr>
            </thead>
            <tbody>
              {clientes.length === 0 && (
                <tr>
                  <td colSpan={5}>Nenhum cliente ainda — os clientes aparecem aqui assim que fizerem o primeiro pedido.</td>
                </tr>
              )}
              {clientes.map((c) => (
                <tr key={c.id}>
                  <td>{c.nome}</td>
                  <td>{c.telefone}</td>
                  <td>{c.totalPedidos}</td>
                  <td>{formatarPreco(c.totalGasto)}</td>
                  <td>{c.ultimoPedido ? new Date(c.ultimoPedido).toLocaleDateString("pt-BR") : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
