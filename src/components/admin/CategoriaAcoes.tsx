"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { deleteCategoryAction } from "@/app/admin/(painel)/categorias/actions";

export default function CategoriaAcoes({ id, produtosCount }: { id: string; produtosCount: number }) {
  const [pending, startTransition] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  function excluir() {
    setErro(null);
    if (produtosCount > 0) {
      setErro(`Não é possível excluir: ${produtosCount} produto(s) usam esta categoria.`);
      return;
    }
    if (!confirm("Excluir esta categoria?")) return;
    startTransition(async () => {
      const resultado = await deleteCategoryAction(id);
      if (resultado?.erro) setErro(resultado.erro);
    });
  }

  return (
    <div>
      <div className="admin-acoes-tabela">
        <Link href={`/admin/categorias/${id}`} className="admin-btn-icone">
          Editar
        </Link>
        <button className="admin-btn-icone" disabled={pending} onClick={excluir}>
          Excluir
        </button>
      </div>
      {erro && <p style={{ color: "var(--erro)", fontSize: "0.78rem", marginTop: 6 }}>{erro}</p>}
    </div>
  );
}
