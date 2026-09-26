import { listCategories } from "@/lib/repositories/categories";
import ProdutoForm from "@/components/admin/ProdutoForm";
import { createProductAction } from "../actions";

export const metadata = { title: "Novo produto" };

export default async function NovoProdutoPage() {
  const categorias = await listCategories({ includeInativas: true });

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Novo produto</h1>
          <p>Cadastre um novo produto no catálogo.</p>
        </div>
      </div>

      <ProdutoForm action={createProductAction} categorias={categorias} />
    </>
  );
}
