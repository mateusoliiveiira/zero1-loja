import { query, queryOne } from "@/lib/db";
import { generateId } from "@/lib/id";
import type { PoolClient } from "pg";

export interface Customer {
  id: string;
  nome: string;
  telefone: string;
  email: string | null;
  cidade: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CustomerWithStats extends Customer {
  totalPedidos: number;
  totalGasto: number;
  ultimoPedido: Date | null;
}

/**
 * Busca cliente pelo telefone ou cria um novo. Usado no checkout — "não
 * obrigar o cliente a criar conta": o cadastro acontece automaticamente a
 * partir do pedido, sem tela de login/senha para o cliente final.
 * Deve ser chamado dentro de uma transação (recebe o client do pg).
 */
export async function findOrCreateCustomer(
  client: PoolClient,
  data: { nome: string; telefone: string }
): Promise<Customer> {
  const existing = await client.query<Customer>(`SELECT * FROM customers WHERE "telefone" = $1`, [
    data.telefone,
  ]);
  if (existing.rows[0]) {
    // Atualiza o nome se o cliente informou um nome diferente desta vez.
    const updated = await client.query<Customer>(
      `UPDATE customers SET "nome" = $2, "updatedAt" = NOW() WHERE "id" = $1 RETURNING *`,
      [existing.rows[0].id, data.nome]
    );
    return updated.rows[0];
  }
  const id = generateId();
  const created = await client.query<Customer>(
    `INSERT INTO customers ("id","nome","telefone","updatedAt") VALUES ($1,$2,$3,NOW()) RETURNING *`,
    [id, data.nome, data.telefone]
  );
  return created.rows[0];
}

/** Lista clientes com estatísticas agregadas dos pedidos (para o admin). */
export async function listCustomersWithStats(): Promise<CustomerWithStats[]> {
  return query<CustomerWithStats>(`
    SELECT
      c.*,
      COUNT(o.id)::int AS "totalPedidos",
      COALESCE(SUM(o."total"), 0)::float AS "totalGasto",
      MAX(o."createdAt") AS "ultimoPedido"
    FROM customers c
    LEFT JOIN orders o ON o."customerId" = c.id
    GROUP BY c.id
    ORDER BY MAX(o."createdAt") DESC NULLS LAST
  `);
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  return queryOne<Customer>(`SELECT * FROM customers WHERE "id" = $1`, [id]);
}
