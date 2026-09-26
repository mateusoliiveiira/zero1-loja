import { notFound } from "next/navigation";
import { listCategories } from "@/lib/repositories/categories";
import { getProductById } from "@/lib/repositories/products";
import ProdutoForm from "@/components/admin/ProdutoForm";
import { updateProductAction } from "../actions";

export const metadata = { title: "Editar produto" };

export default async function EditarProdutoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [categorias, produto] = await Promise.all([
    listCategories({ includeInativas: true }),
    getProductById(id),
  ]);

  if (!produto) notFound();

  const acaoComId = updateProductAction.bind(null, id);

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Editar produto</h1>
          <p>{produto.nome}</p>
        </div>
      </div>

      <ProdutoForm
        action={acaoComId}
        categorias={categorias}
        valoresIniciais={{
          nome: produto.nome,
          slug: produto.slug,
          descricao: produto.descricao,
          marca: produto.marca,
          preco: produto.preco,
          precoPromocional: produto.precoPromocional,
          estoque: produto.estoque,
          estoqueMinimo: produto.estoqueMinimo,
          categoriaId: produto.categoriaId,
          tamanhos: produto.tamanhos,
          cores: produto.cores,
          imagens: produto.imagens.map((i) => i.url),
          ativo: produto.ativo,
          destaque: produto.destaque,
        }}
      />
    </>
  );
}
