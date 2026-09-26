import Link from "next/link";
import { listCategoriesWithCounts } from "@/lib/repositories/categories";
import CategoriaAcoes from "@/components/admin/CategoriaAcoes";

export const metadata = { title: "Categorias" };

export default async function AdminCategoriasPage() {
  const categorias = await listCategoriesWithCounts();

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Categorias</h1>
          <p>{categorias.length} categoria(s) cadastrada(s).</p>
        </div>
        <Link href="/admin/categorias/novo" className="btn btn-primario">
          + Nova categoria
        </Link>
      </div>

      <div className="admin-painel">
        <div className="admin-tabela-wrap">
          <table className="admin-tabela">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Slug</th>
                <th>Produtos</th>
                <th>Ordem</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {categorias.map((c) => (
                <tr key={c.id}>
                  <td>{c.nome}</td>
                  <td>{c.slug}</td>
                  <td>{c.produtosCount}</td>
                  <td>{c.ordem}</td>
                  <td>{c.ativo ? "Ativa" : "Inativa"}</td>
                  <td>
                    <CategoriaAcoes id={c.id} produtosCount={c.produtosCount} />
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
