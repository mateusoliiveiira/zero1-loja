import { pool, query, queryOne, withTransaction } from "@/lib/db";
import { generateId } from "@/lib/id";
import { findOrCreateCustomer } from "@/lib/repositories/customers";
import { ORDER_STATUSES, type OrderStatus, type TipoRecebimento } from "@/lib/order-status";

export { ORDER_STATUSES, type OrderStatus, type TipoRecebimento };

export interface Order {
  id: string;
  numero: number;
  customerId: string;
  nomeCliente: string;
  telefoneCliente: string;
  subtotal: number;
  descontos: number;
  total: number;
  tipoRecebimento: TipoRecebimento;
  endereco: any | null;
  observacao: string | null;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  nomeProduto: string;
  tamanho: string | null;
  cor: string | null;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface OrderWithItems extends Order {
  itens: OrderItem[];
}

/** Item de carrinho enviado pelo cliente — NUNCA confiável quanto a preço. */
export interface CartItemInput {
  productId: string;
  tamanho?: string | null;
  cor?: string | null;
  quantidade: number;
}

export interface CreateOrderInput {
  nomeCliente: string;
  telefoneCliente: string;
  itens: CartItemInput[];
  observacao?: string | null;
  tipoRecebimento?: TipoRecebimento;
}

export class OrderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderValidationError";
  }
}

/**
 * Cria um pedido validando TUDO no servidor: busca cada produto atual no
 * banco, confere se está ativo, se tem estoque suficiente, se o
 * tamanho/cor pedidos existem, recalcula o preço unitário (usando o preço
 * promocional se houver) e o total — nunca usa preço vindo do frontend.
 * Tudo dentro de uma transação: se algo falhar, nada é gravado, e o
 * estoque só é debitado se o pedido inteiro for criado com sucesso.
 */
export async function createOrder(input: CreateOrderInput): Promise<OrderWithItems> {
  if (!input.itens || input.itens.length === 0) {
    throw new OrderValidationError("O carrinho está vazio.");
  }
  if (!input.nomeCliente?.trim()) {
    throw new OrderValidationError("Informe seu nome.");
  }
  if (!input.telefoneCliente?.trim()) {
    throw new OrderValidationError("Informe seu telefone/WhatsApp.");
  }

  return withTransaction(async (client) => {
    let subtotal = 0;
    const itemsToInsert: Omit<OrderItem, "id" | "orderId">[] = [];

    for (const item of input.itens) {
      if (!item.productId || item.quantidade < 1) {
        throw new OrderValidationError("Item de pedido inválido.");
      }

      // Bloqueia a linha do produto para evitar condição de corrida entre
      // dois pedidos concorrentes disputando o mesmo estoque.
      const productRes = await client.query(
        `SELECT * FROM products WHERE "id" = $1 FOR UPDATE`,
        [item.productId]
      );
      const product = productRes.rows[0];

      if (!product) {
        throw new OrderValidationError(`Produto não encontrado (id: ${item.productId}).`);
      }
      if (!product.ativo) {
        throw new OrderValidationError(`O produto "${product.nome}" não está mais disponível.`);
      }
      if (product.tamanhos?.length > 0 && (!item.tamanho || !product.tamanhos.includes(item.tamanho))) {
        throw new OrderValidationError(`Selecione um tamanho válido para "${product.nome}".`);
      }
      if (product.cores?.length > 0 && (!item.cor || !product.cores.includes(item.cor))) {
        throw new OrderValidationError(`Selecione uma cor válida para "${product.nome}".`);
      }
      if (product.estoque < item.quantidade) {
        throw new OrderValidationError(
          `Estoque insuficiente para "${product.nome}". Disponível: ${product.estoque}.`
        );
      }

      // Preço recalculado a partir do banco — nunca confiar no valor do frontend.
      const precoUnitario = product.precoPromocional ?? product.preco;
      const itemSubtotal = Number((precoUnitario * item.quantidade).toFixed(2));
      subtotal += itemSubtotal;

      itemsToInsert.push({
        productId: product.id,
        nomeProduto: product.nome,
        tamanho: item.tamanho ?? null,
        cor: item.cor ?? null,
        quantidade: item.quantidade,
        precoUnitario,
        subtotal: itemSubtotal,
      });

      // Debita o estoque agora, dentro da mesma transação.
      await client.query(`UPDATE products SET "estoque" = "estoque" - $1 WHERE "id" = $2`, [
        item.quantidade,
        product.id,
      ]);
    }

    subtotal = Number(subtotal.toFixed(2));
    const descontos = 0; // sem cupons/promoções de carrinho nesta fase
    const total = Number((subtotal - descontos).toFixed(2));

    const customer = await findOrCreateCustomer(client, {
      nome: input.nomeCliente.trim(),
      telefone: input.telefoneCliente.trim(),
    });

    const orderId = generateId();
    const orderRes = await client.query<Order>(
      `INSERT INTO orders
        ("id","customerId","nomeCliente","telefoneCliente","subtotal","descontos","total","tipoRecebimento","observacao","status","updatedAt")
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'PENDENTE',NOW())
       RETURNING *`,
      [
        orderId,
        customer.id,
        input.nomeCliente.trim(),
        input.telefoneCliente.trim(),
        subtotal,
        descontos,
        total,
        input.tipoRecebimento ?? "RETIRADA",
        input.observacao?.trim() || null,
      ]
    );

    const insertedItems: OrderItem[] = [];
    for (const item of itemsToInsert) {
      const itemId = generateId();
      const res = await client.query<OrderItem>(
        `INSERT INTO order_items
          ("id","orderId","productId","nomeProduto","tamanho","cor","quantidade","precoUnitario","subtotal")
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
         RETURNING *`,
        [
          itemId,
          orderId,
          item.productId,
          item.nomeProduto,
          item.tamanho,
          item.cor,
          item.quantidade,
          item.precoUnitario,
          item.subtotal,
        ]
      );
      insertedItems.push(res.rows[0]);
    }

    return { ...orderRes.rows[0], itens: insertedItems };
  });
}

export async function listOrders(opts: { status?: OrderStatus } = {}): Promise<Order[]> {
  if (opts.status) {
    return query<Order>(`SELECT * FROM orders WHERE "status" = $1 ORDER BY "createdAt" DESC`, [
      opts.status,
    ]);
  }
  return query<Order>(`SELECT * FROM orders ORDER BY "createdAt" DESC`);
}

export async function getOrderById(id: string): Promise<OrderWithItems | null> {
  const order = await queryOne<Order>(`SELECT * FROM orders WHERE "id" = $1`, [id]);
  if (!order) return null;
  const itens = await query<OrderItem>(
    `SELECT * FROM order_items WHERE "orderId" = $1 ORDER BY "id" ASC`,
    [id]
  );
  return { ...order, itens };
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<Order | null> {
  return queryOne<Order>(
    `UPDATE orders SET "status" = $2, "updatedAt" = NOW() WHERE "id" = $1 RETURNING *`,
    [id, status]
  );
}

export interface DashboardMetrics {
  totalPedidos: number;
  pedidosPorStatus: Record<OrderStatus, number>;
  produtosCadastrados: number;
  produtosSemEstoque: number;
  produtosEstoqueBaixo: number;
  faturamentoTotal: number;
  faturamentoConcluidos: number;
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const [totalRow, statusRows, produtosRow, semEstoqueRow, estoqueBaixoRow, faturamentoRow, faturamentoConcluidosRow] =
    await Promise.all([
      queryOne<{ count: string }>(`SELECT COUNT(*) AS count FROM orders`),
      query<{ status: OrderStatus; count: string }>(
        `SELECT "status", COUNT(*) AS count FROM orders GROUP BY "status"`
      ),
      queryOne<{ count: string }>(`SELECT COUNT(*) AS count FROM products WHERE "ativo" = true`),
      queryOne<{ count: string }>(
        `SELECT COUNT(*) AS count FROM products WHERE "estoque" = 0 AND "ativo" = true`
      ),
      queryOne<{ count: string }>(
        `SELECT COUNT(*) AS count FROM products WHERE "estoque" > 0 AND "estoque" <= "estoqueMinimo" AND "ativo" = true`
      ),
      queryOne<{ total: number }>(`SELECT COALESCE(SUM("total"), 0)::float AS total FROM orders WHERE "status" != 'CANCELADO'`),
      queryOne<{ total: number }>(`SELECT COALESCE(SUM("total"), 0)::float AS total FROM orders WHERE "status" = 'CONCLUIDO'`),
    ]);

  const pedidosPorStatus = ORDER_STATUSES.reduce((acc, status) => {
    acc[status] = 0;
    return acc;
  }, {} as Record<OrderStatus, number>);
  for (const row of statusRows) {
    pedidosPorStatus[row.status] = parseInt(row.count, 10);
  }

  return {
    totalPedidos: totalRow ? parseInt(totalRow.count, 10) : 0,
    pedidosPorStatus,
    produtosCadastrados: produtosRow ? parseInt(produtosRow.count, 10) : 0,
    produtosSemEstoque: semEstoqueRow ? parseInt(semEstoqueRow.count, 10) : 0,
    produtosEstoqueBaixo: estoqueBaixoRow ? parseInt(estoqueBaixoRow.count, 10) : 0,
    faturamentoTotal: faturamentoRow?.total ?? 0,
    faturamentoConcluidos: faturamentoConcluidosRow?.total ?? 0,
  };
}
