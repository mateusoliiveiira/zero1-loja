"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updateSettingsAction } from "@/app/admin/(painel)/configuracoes/actions";

function BotaoSalvar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn btn-primario" disabled={pending}>
      {pending ? "Salvando..." : "Salvar configurações"}
    </button>
  );
}

export default function ConfiguracoesForm({
  valoresIniciais,
}: {
  valoresIniciais: {
    nomeLoja: string;
    whatsapp: string;
    telefone: string;
    endereco: string;
    horario: string;
    instagram: string;
    descricao: string;
  };
}) {
  const [state, formAction] = useActionState(updateSettingsAction, undefined);
  const v = valoresIniciais;

  return (
    <form action={formAction} className="admin-painel">
      {state?.erro && <p style={{ color: "var(--erro)", marginBottom: 16 }}>{state.erro}</p>}
      {state?.sucesso && <p style={{ color: "var(--sucesso)", marginBottom: 16 }}>Configurações salvas com sucesso!</p>}

      <div className="admin-form-grid">
        <div className="campo">
          <label htmlFor="nomeLoja">Nome da loja</label>
          <input id="nomeLoja" name="nomeLoja" defaultValue={v.nomeLoja} required />
        </div>
        <div className="campo">
          <label htmlFor="whatsapp">
            WhatsApp (DDI+DDD+número, só dígitos) <span className="obrigatorio">*</span>
          </label>
          <input id="whatsapp" name="whatsapp" defaultValue={v.whatsapp} placeholder="5518999999999" required />
        </div>
        <div className="campo">
          <label htmlFor="telefone">Telefone de exibição</label>
          <input id="telefone" name="telefone" defaultValue={v.telefone} placeholder="(18) 99999-9999" required />
        </div>
        <div className="campo">
          <label htmlFor="instagram">Instagram (usuário)</label>
          <input id="instagram" name="instagram" defaultValue={v.instagram} placeholder="@zer01conceito" required />
        </div>
        <div className="campo campo-full">
          <label htmlFor="endereco">Endereço</label>
          <input id="endereco" name="endereco" defaultValue={v.endereco} required />
        </div>
        <div className="campo campo-full">
          <label htmlFor="horario">Horário de funcionamento</label>
          <input id="horario" name="horario" defaultValue={v.horario} required />
        </div>
        <div className="campo campo-full">
          <label htmlFor="descricao">Descrição / slogan da loja</label>
          <textarea id="descricao" name="descricao" rows={3} defaultValue={v.descricao} required />
        </div>
      </div>

      <BotaoSalvar />

      <p style={{ fontSize: "0.78rem", color: "var(--cinza-texto)", marginTop: 14 }}>
        O número de WhatsApp para onde os pedidos são enviados é lido daqui (não há número fixo no código).
      </p>
    </form>
  );
}
