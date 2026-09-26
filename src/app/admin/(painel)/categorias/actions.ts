"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { categoryFormSchema } from "@/lib/validation";
import { createCategory, updateCategory, deleteCategory } from "@/lib/repositories/categories";

async function exigirAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Não autorizado.");
}

function parseFormulario(formData: FormData) {
  const bruto = {
    nome: formData.get("nome"),
    slug: formData.get("slug"),
    ordem: formData.get("ordem") || 0,
    ativo: formData.get("ativo") === "on",
    imagemUrl: formData.get("imagemUrl") || "",
  };
  const resultado = categoryFormSchema.safeParse(bruto);
  if (!resultado.success) {
    return { erro: resultado.error.issues[0]?.message || "Dados inválidos." } as const;
  }
  return { dados: resultado.data } as const;
}

export async function createCategoryAction(
  _prevState: { erro?: string } | undefined,
  formData: FormData
): Promise<{ erro?: string }> {
  await exigirAdmin();
  const parsed = parseFormulario(formData);
  if ("erro" in parsed) return { erro: parsed.erro };

  try {
    await createCategory({
      nome: parsed.dados.nome,
      slug: parsed.dados.slug,
      ordem: parsed.dados.ordem,
      ativo: parsed.dados.ativo,
      imagemUrl: parsed.dados.imagemUrl || null,
    });
  } catch (err: any) {
    if (String(err?.message).includes("duplicate key")) {
      return { erro: "Já existe uma categoria com esse slug." };
    }
    return { erro: "Não foi possível salvar a categoria." };
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/");
  redirect("/admin/categorias");
}

export async function updateCategoryAction(
  id: string,
  _prevState: { erro?: string } | undefined,
  formData: FormData
): Promise<{ erro?: string }> {
  await exigirAdmin();
  const parsed = parseFormulario(formData);
  if ("erro" in parsed) return { erro: parsed.erro };

  try {
    await updateCategory(id, {
      nome: parsed.dados.nome,
      slug: parsed.dados.slug,
      ordem: parsed.dados.ordem,
      ativo: parsed.dados.ativo,
      imagemUrl: parsed.dados.imagemUrl || null,
    });
  } catch (err: any) {
    if (String(err?.message).includes("duplicate key")) {
      return { erro: "Já existe uma categoria com esse slug." };
    }
    return { erro: "Não foi possível salvar a categoria." };
  }

  revalidatePath("/admin/categorias");
  revalidatePath("/");
  redirect("/admin/categorias");
}

export async function deleteCategoryAction(id: string): Promise<{ erro?: string } | void> {
  await exigirAdmin();
  const resultado = await deleteCategory(id);
  if (!resultado.ok) {
    return { erro: resultado.motivo };
  }
  revalidatePath("/admin/categorias");
  revalidatePath("/");
}
