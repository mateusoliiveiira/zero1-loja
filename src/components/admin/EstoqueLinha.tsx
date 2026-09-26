"use client";

import { useState, useTransition } from "react";
import { updateStockAction } from "@/app/admin/(painel)/estoque/actions";

export default function EstoqueLinha({
  id,
  nome,
  estoqueInicial,
  estoqueMinimo,
}: {
  id: string;
  nome: string;
  estoqueInicial: number;
  estoqueMinimo: number;
}) {
  const [valor, setValor] = useState(estoqueInicial);
  const [pending, startTransition] = useTransition();

  const status =
    valor === 0 ? { texto: "Sem estoque", classe: "admin-estoque-zero" } :
    valor <= estoqueMinimo ? { texto: "Estoque baixo", classe: "admin-estoque-baixo" } :
    { texto: "Estoque normal", classe: "admin-estoque-normal" };

  function salvar() {
    startTransition(() => updateStockAction(id, valor));
  }

  return (
    <tr>
      <td>{nome}</td>
      <td>
        <input
          type="number"
          min={0}
          value={valor}
          onChange={(e) => setValor(Number(e.target.value))}
          style={{ width: 90 }}
        />
      </td>
      <td>{estoqueMinimo}</td>
      <td>
        <span className={status.classe}>{status.texto}</span>
      </td>
      <td>
        <button className="admin-btn-icone" disabled={pending || valor === estoqueInicial} onClick={salvar}>
          {pending ? "Salvando..." : "Salvar"}
        </button>
      </td>
    </tr>
  );
}
