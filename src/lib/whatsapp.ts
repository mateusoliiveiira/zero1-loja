/**
 * Utilitário para montar links do WhatsApp (wa.me).
 *
 * O número da loja NUNCA fica fixo espalhado pelo código: ele vem da
 * variável de ambiente NEXT_PUBLIC_WHATSAPP_NUMBER (definida no `.env`) ou,
 * quando disponível, das configurações da loja gravadas no banco
 * (`store_settings.whatsapp`, editável pelo admin).
 */
export function gerarLinkWhatsApp(mensagem: string, numero?: string | null): string {
  const numeroFinal = (numero || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return `https://wa.me/${numeroFinal}?text=${encodeURIComponent(mensagem)}`;
}

export function mensagemContatoGeral(nomeLoja: string): string {
  return `Olá! Vim pelo site da ${nomeLoja} e gostaria de mais informações. 🛍️`;
}
