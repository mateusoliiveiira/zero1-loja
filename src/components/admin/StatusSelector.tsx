"use client";

import { useTransition } from "react";
import { updateStatusAction } from "@/app/admin/(painel)/pedidos/actions";
import { ORDER_STATUSES } from "@/lib/order-status";

const LABEL: Record<string, string> = {
  PENDENTE: "Pendente",
  CONFIRMADO: "Confirmado",
  EM_PREPARACAO: "Em preparação",
  PRONTO: "Pronto",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
};

export default function StatusSelector({ id, statusAtual }: { id: string; statusAtual: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      defaultValue={statusAtual}
      disabled={pending}
      onChange={(e) => startTransition(() => updateStatusAction(id, e.target.value))}
      style={{ maxWidth: 240 }}
    >
      {ORDER_STATUSES.map((s) => (
        <option key={s} value={s}>
          {LABEL[s]}
        </option>
      ))}
    </select>
  );
}
