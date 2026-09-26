"use client";

import { ReactNode } from "react";
import { gerarLinkWhatsApp, mensagemContatoGeral } from "@/lib/whatsapp";

/**
 * Link/botão que abre o WhatsApp com a mensagem padrão de contato geral.
 * Usado no rodapé, na faixa de CTA da home e no botão flutuante.
 */
export default function WhatsAppContatoLink({
  nomeLoja,
  children,
  className,
  ...rest
}: {
  nomeLoja: string;
  children: ReactNode;
  className?: string;
  [key: string]: any;
}) {
  function abrir(e: React.MouseEvent) {
    e.preventDefault();
    const link = gerarLinkWhatsApp(mensagemContatoGeral(nomeLoja));
    window.open(link, "_blank", "noopener");
  }

  return (
    <a href="#" onClick={abrir} className={className} {...rest}>
      {children}
    </a>
  );
}
