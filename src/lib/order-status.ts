/**
 * Enum de status do pedido isolado num módulo sem dependências de servidor
 * (sem `pg`), para poder ser importado com segurança tanto no backend
 * (`src/lib/repositories/orders.ts`) quanto em Client Components (ex.:
 * o seletor de status no admin) sem arrastar o driver do Postgres para o
 * bundle do navegador.
 */
export type OrderStatus =
  | "PENDENTE"
  | "CONFIRMADO"
  | "EM_PREPARACAO"
  | "PRONTO"
  | "CONCLUIDO"
  | "CANCELADO";

export const ORDER_STATUSES: OrderStatus[] = [
  "PENDENTE",
  "CONFIRMADO",
  "EM_PREPARACAO",
  "PRONTO",
  "CONCLUIDO",
  "CANCELADO",
];

export type TipoRecebimento = "RETIRADA" | "ENTREGA";
