import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createOrder, OrderValidationError } from "@/lib/repositories/orders";
import { getStoreSettings } from "@/lib/repositories/settings";
import { gerarLinkWhatsApp } from "@/lib/whatsapp";
import { formatarPreco } from "@/lib/format";

const itemSchema = z.object({
  productId: z.string().min(1),
  tamanho: z.string().nullable().optional(),
  cor: z.string().nullable().optional(),
  quantidade: z.number().int().min(1).max(99),
});

const checkoutSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome completo."),
  telefone: z.string().trim().min(8, "Informe um telefone/WhatsApp válido."),
  observacao: z.string().trim().max(500).optional().nullable(),
  itens: z.array(itemSchema).min(1, "O carrinho está vazio."),
});

/**
 * Cria o pedido. TODA a validação de preço/estoque acontece dentro de
 * `createOrder` (busca o produto de novo no banco) — o frontend só manda
 * ids/quantidades/variações, nunca preços. Depois de gravar o pedido, monta
 * a mensagem do WhatsApp a partir dos dados JÁ SALVOS no banco (não do que
 * o cliente enviou), garantindo que a mensagem reflita exatamente o pedido
 * registrado.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ erro: "JSON inválido." }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    const primeiraMensagem = parsed.error.issues[0]?.message || "Dados inválidos.";
    return NextResponse.json({ erro: primeiraMensagem }, { status: 400 });
  }

  try {
    const pedido = await createOrder({
      nomeCliente: parsed.data.nome,
      telefoneCliente: parsed.data.telefone,
      observacao: parsed.data.observacao,
      tipoRecebimento: "RETIRADA",
      itens: parsed.data.itens.map((i) => ({
        productId: i.productId,
        tamanho: i.tamanho ?? null,
        cor: i.cor ?? null,
        quantidade: i.quantidade,
      })),
    });

    const settings = await getStoreSettings();
    const mensagem = montarMensagemWhatsApp(pedido, settings.endereco);
    const linkWhatsApp = gerarLinkWhatsApp(mensagem, settings.whatsapp);

    return NextResponse.json({
      sucesso: true,
      numeroPedido: pedido.numero,
      total: pedido.total,
      linkWhatsApp,
    });
  } catch (err) {
    if (err instanceof OrderValidationError) {
      return NextResponse.json({ erro: err.message }, { status: 422 });
    }
    console.error("Erro ao criar pedido:", err);
    return NextResponse.json({ erro: "Não foi possível concluir o pedido. Tente novamente." }, { status: 500 });
  }
}

function montarMensagemWhatsApp(
  pedido: Awaited<ReturnType<typeof createOrder>>,
  enderecoLoja: string
): string {
  const linhas: string[] = [];
  linhas.push(`Pedido ZERO1 #${pedido.numero}`);
  linhas.push("");
  linhas.push(`👤 Cliente: ${pedido.nomeCliente}`);
  linhas.push(`📱 Telefone: ${pedido.telefoneCliente}`);
  linhas.push("");
  linhas.push("🛍️ PRODUTOS:");

  for (const item of pedido.itens) {
    linhas.push("");
    linhas.push(item.nomeProduto);
    if (item.tamanho) linhas.push(`Tamanho: ${item.tamanho}`);
    if (item.cor) linhas.push(`Cor: ${item.cor}`);
    linhas.push(`Quantidade: ${item.quantidade}`);
    linhas.push(`Preço: ${formatarPreco(item.precoUnitario)}`);
  }

  linhas.push("");
  linhas.push(`💰 Total: ${formatarPreco(pedido.total)}`);
  linhas.push(`📦 Forma de recebimento: Retirada na loja (${enderecoLoja})`);

  if (pedido.observacao) {
    linhas.push(`📝 Observações: ${pedido.observacao}`);
  }

  linhas.push("");
  linhas.push("Aguardo a confirmação do pedido!");

  return linhas.join("\n");
}
