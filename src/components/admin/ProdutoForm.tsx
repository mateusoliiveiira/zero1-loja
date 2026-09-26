"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";

export interface ProdutoFormValues {
  nome: string;
  slug: string;
  descricao: string;
  marca: string;
  preco: number;
  precoPromocional: number | null;
  estoque: number;
  estoqueMinimo: number;
  categoriaId: string;
  tamanhos: string[];
  cores: string[];
  imagens: string[];
  ativo: boolean;
  destaque: boolean;
}

interface CategoriaOpcao {
  id: string;
  nome: string;
}

type FormAction = (prevState: { erro?: string } | undefined, formData: FormData) => Promise<{ erro?: string }>;

function BotaoSalvar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primario" disabled={pending}>
      {pending ? "Salvando..." : "Salvar produto"}
    </button>
  );
}

export default function ProdutoForm({
  action,
  categorias,
  valoresIniciais,
}: {
  action: FormAction;
  categorias: CategoriaOpcao[];
  valoresIniciais?: Partial<ProdutoFormValues>;
}) {
  const [state, formAction] = useActionState(action, undefined);

  const v = valoresIniciais;

  return (
    <form action={formAction} className="admin-painel">
      {state?.erro && (
        <p style={{ color: "var(--erro)", marginBottom: 16 }}>{state.erro}</p>
      )}

      <div className="admin-form-grid">
        <div className="campo campo-full">
          <label htmlFor="nome">
            Nome <span className="obrigatorio">*</span>
          </label>
          <input id="nome" name="nome" defaultValue={v?.nome} required />
        </div>

        <div className="campo campo-full">
          <label htmlFor="slug">
            Slug (URL) <span className="obrigatorio">*</span>
          </label>
          <input id="slug" name="slug" defaultValue={v?.slug} placeholder="ex.: camiseta-oversized-preta" required />
        </div>

        <div className="campo campo-full">
          <label htmlFor="descricao">
            Descrição <span className="obrigatorio">*</span>
          </label>
          <textarea id="descricao" name="descricao" rows={4} defaultValue={v?.descricao} required />
        </div>

        <div className="campo">
          <label htmlFor="marca">Marca</label>
          <input id="marca" name="marca" defaultValue={v?.marca ?? "Zer01 Conceito"} />
        </div>

        <div className="campo">
          <label htmlFor="categoriaId">
            Categoria <span className="obrigatorio">*</span>
          </label>
          <select id="categoriaId" name="categoriaId" defaultValue={v?.categoriaId} required>
            <option value="">Selecione...</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="campo">
          <label htmlFor="preco">
            Preço (R$) <span className="obrigatorio">*</span>
          </label>
          <input id="preco" name="preco" type="number" step="0.01" min="0" defaultValue={v?.preco} required />
        </div>

        <div className="campo">
          <label htmlFor="precoPromocional">Preço promocional (R$)</label>
          <input
            id="precoPromocional"
            name="precoPromocional"
            type="number"
            step="0.01"
            min="0"
            defaultValue={v?.precoPromocional ?? ""}
            placeholder="Deixe em branco se não houver promoção"
          />
        </div>

        <div className="campo">
          <label htmlFor="estoque">
            Estoque <span className="obrigatorio">*</span>
          </label>
          <input id="estoque" name="estoque" type="number" min="0" defaultValue={v?.estoque ?? 0} required />
        </div>

        <div className="campo">
          <label htmlFor="estoqueMinimo">Estoque mínimo (alerta)</label>
          <input id="estoqueMinimo" name="estoqueMinimo" type="number" min="0" defaultValue={v?.estoqueMinimo ?? 3} />
        </div>

        <div className="campo">
          <label htmlFor="tamanhos">Tamanhos (separados por vírgula)</label>
          <input id="tamanhos" name="tamanhos" defaultValue={v?.tamanhos?.join(", ")} placeholder="P, M, G, GG" />
        </div>

        <div className="campo">
          <label htmlFor="cores">Cores (separadas por vírgula)</label>
          <input id="cores" name="cores" defaultValue={v?.cores?.join(", ")} placeholder="Preto, Branco" />
        </div>

        <div className="campo campo-full">
          <label htmlFor="imagens">Imagens (uma URL por linha)</label>
          <textarea
            id="imagens"
            name="imagens"
            rows={4}
            defaultValue={v?.imagens?.join("\n")}
            placeholder={"/images/produtos/exemplo.jpg\n/images/produtos/exemplo-2.jpg"}
          />
          <span style={{ fontSize: "0.78rem", color: "var(--cinza-texto)" }}>
            Use caminhos dentro de /images/produtos/ (enviados por FTP/painel de arquivos) ou URLs completas de um
            serviço de imagens (Cloudinary, S3, Vercel Blob etc.).
          </span>
        </div>

        <div className="campo">
          <label>
            <input type="checkbox" name="ativo" defaultChecked={v?.ativo ?? true} style={{ width: "auto", marginRight: 8 }} />
            Produto ativo (visível na loja)
          </label>
        </div>

        <div className="campo">
          <label>
            <input type="checkbox" name="destaque" defaultChecked={v?.destaque ?? false} style={{ width: "auto", marginRight: 8 }} />
            Exibir em "Produtos em destaque" na home
          </label>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <BotaoSalvar />
        <Link href="/admin/produtos" className="btn btn-secundario">
          Cancelar
        </Link>
      </div>
    </form>
  );
}
