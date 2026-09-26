import Link from "next/link";
import { listProducts } from "@/lib/repositories/products";
import { formatarPreco } from "@/lib/format";
import ProdutoAcoes from "@/components/admin/ProdutoAcoes";

export const metadata = { title: "Produtos" };

export default async function AdminProdutosPage() {
  const { produtos, total } = await listProducts({ ativoOnly: false, perPage: 500, sort: "nome" });

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Produtos</h1>
          <p>{total} produto(s) cadastrado(s).</p>
        </div>
        <Link href="/admin/produtos/novo" className="btn btn-primario">
          + Novo produto
        </Link>
      </div>

      <div className="admin-painel">
        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.length === 0 && (
                <tr>
                  <td colSpan={6}>Nenhum produto cadastrado ainda.</td>
                </tr>
              )}
              {produtos.map((p) => (
                <tr key={p.id}>
                  <td>{p.nome}</td>
                  <td>{p.categoria.nome}</td>
                  <td>
                    {formatarPreco(p.precoPromocional ?? p.preco)}
                    {p.precoPromocional != null && (
                      <>
                        {" "}
                        <span style={{ textDecoration: "line-through", color: "var(--cinza-texto)" }}>
                          {formatarPreco(p.preco)}
                        </span>
                      </>
                    )}
                  </td>
                  <td>{p.estoque}</td>
                  <td>{p.ativo ? "Ativo" : "Inativo"}</td>
                  <td>
                    <ProdutoAcoes id={p.id} ativo={p.ativo} />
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
