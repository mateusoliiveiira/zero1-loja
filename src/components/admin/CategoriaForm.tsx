"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";

type FormAction = (prevState: { erro?: string } | undefined, formData: FormData) => Promise<{ erro?: string }>;

function BotaoSalvar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primario" disabled={pending}>
      {pending ? "Salvando..." : "Salvar categoria"}
    </button>
  );
}

export default function CategoriaForm({
  action,
  valoresIniciais,
}: {
  action: FormAction;
  valoresIniciais?: { nome: string; slug: string; ordem: number; ativo: boolean; imagemUrl: string | null };
}) {
  const [state, formAction] = useActionState(action, undefined);
  const v = valoresIniciais;

  return (
    <form action={formAction} className="admin-painel">
      {state?.erro && <p style={{ color: "var(--erro)", marginBottom: 16 }}>{state.erro}</p>}

      <div className="admin-form-grid">
        <div className="campo">
          <label htmlFor="nome">
            Nome <span className="obrigatorio">*</span>
          </label>
          <input id="nome" name="nome" defaultValue={v?.nome} required />
        </div>
        <div className="campo">
          <label htmlFor="slug">
            Slug (URL) <span className="obrigatorio">*</span>
          </label>
          <input id="slug" name="slug" defaultValue={v?.slug} required />
        </div>
        <div className="campo">
          <label htmlFor="ordem">Ordem de exibição</label>
          <input id="ordem" name="ordem" type="number" defaultValue={v?.ordem ?? 0} />
        </div>
        <div className="campo campo-full">
          <label htmlFor="imagemUrl">Imagem de capa (para o card na home)</label>
          <input id="imagemUrl" name="imagemUrl" defaultValue={v?.imagemUrl ?? ""} placeholder="/images/cat-nome.jpg" />
        </div>
        <div className="campo">
          <label>
            <input type="checkbox" name="ativo" defaultChecked={v?.ativo ?? true} style={{ width: "auto", marginRight: 8 }} />
            Categoria ativa
          </label>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <BotaoSalvar />
        <Link href="/admin/categorias" className="btn btn-secundario">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
