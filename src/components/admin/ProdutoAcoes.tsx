"use client";

import Link from "next/link";
import { useTransition } from "react";
import { toggleAtivoAction, deleteProductAction } from "@/app/admin/(painel)/produtos/actions";

export default function ProdutoAcoes({ id, ativo }: { id: string; ativo: boolean }) {
  const [pending, startTransition] = useTransition();

  function excluir() {
    if (!confirm("Excluir este produto definitivamente? Essa ação não pode ser desfeita.")) return;
    startTransition(() => deleteProductAction(id));
  }

  return (
    <div className="admin-acoes-tabela">
      <Link href={`/admin/produtos/${id}`} className="admin-btn-icone">
        Editar
      </Link>
      <button className="admin-btn-icone" disabled={pending} onClick={() => startTransition(() => toggleAtivoAction(id))}>
        {ativo ? "Desativar" : "Ativar"}
      </button>
      <button className="admin-btn-icone" disabled={pending} onClick={excluir}>
        Excluir
      </button>
    </div>
  );
}
