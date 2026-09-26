import { notFound } from "next/navigation";
import { getCategoryById } from "@/lib/repositories/categories";
import CategoriaForm from "@/components/admin/CategoriaForm";
import { updateCategoryAction } from "../actions";

export const metadata = { title: "Editar categoria" };

export default async function EditarCategoriaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const categoria = await getCategoryById(id);
  if (!categoria) notFound();

  const acaoComId = updateCategoryAction.bind(null, id);

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Editar categoria</h1>
          <p>{categoria.nome}</p>
        </div>
      </div>
      <CategoriaForm action={acaoComId} valoresIniciais={categoria} />
    </>
  );
}
