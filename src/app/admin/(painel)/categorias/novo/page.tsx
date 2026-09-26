import CategoriaForm from "@/components/admin/CategoriaForm";
import { createCategoryAction } from "../actions";

export const metadata = { title: "Nova categoria" };

export default function NovaCategoriaPage() {
  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Nova categoria</h1>
        </div>
      </div>
      <CategoriaForm action={createCategoryAction} />
    </>
  );
}
