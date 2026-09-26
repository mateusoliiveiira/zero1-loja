"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { productFormSchema, parseLinhas } from "@/lib/validation";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductAtivo,
} from "@/lib/repositories/products";

async function exigirAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error("Não autorizado.");
  }
}

function parseFormulario(formData: FormData) {
  const bruto = {
    nome: formData.get("nome"),
    slug: formData.get("slug"),
    descricao: formData.get("descricao"),
    marca: formData.get("marca") || "Zer01 Conceito",
    preco: formData.get("preco"),
    precoPromocional: formData.get("precoPromocional") || "",
    estoque: formData.get("estoque"),
    estoqueMinimo: formData.get("estoqueMinimo") || 3,
    categoriaId: formData.get("categoriaId"),
    tamanhos: formData.get("tamanhos") || "",
    cores: formData.get("cores") || "",
    imagens: formData.get("imagens") || "",
    ativo: formData.get("ativo") === "on",
    destaque: formData.get("destaque") === "on",
  };

  const resultado = productFormSchema.safeParse(bruto);
  if (!resultado.success) {
    return { erro: resultado.error.issues[0]?.message || "Dados inválidos." } as const;
  }
  return { dados: resultado.data } as const;
}

export async function createProductAction(
  _prevState: { erro?: string } | undefined,
  formData: FormData
): Promise<{ erro?: string }> {
  await exigirAdmin();
  const parsed = parseFormulario(formData);
  if ("erro" in parsed) return { erro: parsed.erro };

  const d = parsed.dados;
  try {
    await createProduct({
      nome: d.nome,
      slug: d.slug,
      descricao: d.descricao,
      marca: d.marca,
      preco: d.preco,
      precoPromocional: d.precoPromocional,
      estoque: d.estoque,
      estoqueMinimo: d.estoqueMinimo,
      categoriaId: d.categoriaId,
      tamanhos: parseLinhas(d.tamanhos.replace(/,/g, "\n")),
      cores: parseLinhas(d.cores.replace(/,/g, "\n")),
      imagens: parseLinhas(d.imagens),
      ativo: d.ativo,
      destaque: d.destaque,
    });
  } catch (err: any) {
    if (String(err?.message).includes("duplicate key")) {
      return { erro: "Já existe um produto com esse slug." };
    }
    return { erro: "Não foi possível salvar o produto." };
  }

  revalidatePath("/admin/produtos");
  revalidatePath("/produtos");
  redirect("/admin/produtos");
}

export async function updateProductAction(
  id: string,
  _prevState: { erro?: string } | undefined,
  formData: FormData
): Promise<{ erro?: string }> {
  await exigirAdmin();
  const parsed = parseFormulario(formData);
  if ("erro" in parsed) return { erro: parsed.erro };

  const d = parsed.dados;
  try {
    await updateProduct(id, {
      nome: d.nome,
      slug: d.slug,
      descricao: d.descricao,
      marca: d.marca,
      preco: d.preco,
      precoPromocional: d.precoPromocional,
      estoque: d.estoque,
      estoqueMinimo: d.estoqueMinimo,
      categoriaId: d.categoriaId,
      tamanhos: parseLinhas(d.tamanhos.replace(/,/g, "\n")),
      cores: parseLinhas(d.cores.replace(/,/g, "\n")),
      imagens: parseLinhas(d.imagens),
      ativo: d.ativo,
      destaque: d.destaque,
    });
  } catch (err: any) {
    if (String(err?.message).includes("duplicate key")) {
      return { erro: "Já existe um produto com esse slug." };
    }
    return { erro: "Não foi possível salvar o produto." };
  }

  revalidatePath("/admin/produtos");
  revalidatePath("/produtos");
  revalidatePath(`/produtos/${d.slug}`);
  redirect("/admin/produtos");
}

export async function toggleAtivoAction(id: string) {
  await exigirAdmin();
  await toggleProductAtivo(id);
  revalidatePath("/admin/produtos");
  revalidatePath("/produtos");
}

export async function deleteProductAction(id: string) {
  await exigirAdmin();
  await deleteProduct(id);
  revalidatePath("/admin/produtos");
  revalidatePath("/produtos");
}
