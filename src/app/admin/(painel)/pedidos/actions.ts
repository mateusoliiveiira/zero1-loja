"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { updateOrderStatus, ORDER_STATUSES, type OrderStatus } from "@/lib/repositories/orders";

export async function updateStatusAction(id: string, status: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Não autorizado.");

  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    throw new Error("Status inválido.");
  }

  await updateOrderStatus(id, status as OrderStatus);
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${id}`);
  revalidatePath("/admin/dashboard");
}
