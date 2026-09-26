"use server";

import { getServerSession } from "next-auth";
import { revalidatePath } from "next/cache";
import { authOptions } from "@/lib/auth";
import { settingsFormSchema } from "@/lib/validation";
import { updateStoreSettings } from "@/lib/repositories/settings";

export async function updateSettingsAction(
  _prevState: { erro?: string; sucesso?: boolean } | undefined,
  formData: FormData
): Promise<{ erro?: string; sucesso?: boolean }> {
  const session = await getServerSession(authOptions);
  if (!session?.user) throw new Error("Não autorizado.");

  const bruto = {
    nomeLoja: formData.get("nomeLoja"),
    whatsapp: formData.get("whatsapp"),
    telefone: formData.get("telefone"),
    endereco: formData.get("endereco"),
    horario: formData.get("horario"),
    instagram: formData.get("instagram"),
    descricao: formData.get("descricao"),
  };

  const resultado = settingsFormSchema.safeParse(bruto);
  if (!resultado.success) {
    return { erro: resultado.error.issues[0]?.message || "Dados inválidos." };
  }

  await updateStoreSettings(resultado.data);

  revalidatePath("/", "layout");
  revalidatePath("/admin/configuracoes");

  return { sucesso: true };
}
