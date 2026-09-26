"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { updateProduct } from "@/lib/repositories/products";

export async function updateStockAction(id: string, novoEstoque: number) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Não autorizado.");

  if (!Number.isFinite(novoEstoque) || novoEstoque < 0) {
    throw new Error("Estoque inválido.");
  }

  await updateProduct(id, { estoque: Math.floor(novoEstoque) });
  revalidatePath("/admin/estoque");
  revalidatePath("/admin/dashboard");
  revalidatePath("/produtos");
}
