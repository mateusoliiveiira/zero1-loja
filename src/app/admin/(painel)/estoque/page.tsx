import { listProducts } from "@/lib/repositories/products";
import EstoqueLinha from "@/components/admin/EstoqueLinha";

export const metadata = { title: "Estoque" };

export default async function AdminEstoquePage() {
  const { produtos } = await listProducts({ ativoOnly: false, perPage: 500, sort: "nome" });

  const semEstoque = produtos.filter((p) => p.estoque === 0).length;
  const estoqueBaixo = produtos.filter((p) => p.estoque > 0 && p.estoque <= p.estoqueMinimo).length;

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Estoque</h1>
          <p>Controle rápido de estoque de todos os produtos.</p>
        </div>
      </div>

      <div className="admin-cards">
        <div className="admin-card">
          <div className="admin-card-label">Produtos</div>
          <div className="admin-card-valor">{produtos.length}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Sem estoque</div>
          <div className="admin-card-valor alerta">{semEstoque}</div>
        </div>
        <div className="admin-card">
          <div className="admin-card-label">Estoque baixo</div>
          <div className="admin-card-valor alerta">{estoqueBaixo}</div>
        </div>
      </div>

      <div className="admin-painel">
        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Estoque atual</th>
                <th>Estoque mínimo</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((p) => (
                <EstoqueLinha key={p.id} id={p.id} nome={p.nome} estoqueInicial={p.estoque} estoqueMinimo={p.estoqueMinimo} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
