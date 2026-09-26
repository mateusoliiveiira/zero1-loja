/**
 * Camada de conexão com o PostgreSQL.
 *
 * IMPORTANTE (leia o relatório final para o contexto completo):
 * O modelo de dados "oficial" do projeto é o `prisma/schema.prisma` — é ele
 * que documenta todas as tabelas, campos e relações, e é o que você deve
 * editar quando quiser mudar o banco (depois rode `npm run db:migrate`).
 *
 * Neste ambiente de desenvolvimento específico (sandbox), o download dos
 * engines do Prisma (binaries.prisma.sh) está bloqueado pela política de
 * rede, então o `@prisma/client` não pôde ser gerado aqui. Para o projeto
 * funcionar de ponta a ponta mesmo assim, esta camada usa o driver `pg`
 * (node-postgres) diretamente, com SQL parametrizado (sem risco de SQL
 * injection) nos repositórios dentro de `src/lib/repositories/`.
 *
 * Na sua máquina (com internet normal), `npx prisma generate` funciona
 * normalmente e o `@prisma/client` pode ser usado sem qualquer alteração no
 * schema — o banco já foi criado com a migration em `prisma/migrations/`.
 */
import { Pool, types } from "pg";

// NUMERIC/DECIMAL do Postgres volta como string por padrão (para não perder
// precisão). Para uma loja deste porte, converter para number simplifica todo
// o código de preços/totais — então registramos um parser global para o tipo
// "numeric" (OID 1700).
types.setTypeParser(1700, (value) => (value === null ? null : parseFloat(value)));

declare global {
  // eslint-disable-next-line no-var
  var __zero1Pool: Pool | undefined;
}

/**
 * Pool de conexões reaproveitado entre hot-reloads do Next.js em
 * desenvolvimento (evita esgotar as conexões do Postgres a cada refresh).
 */
export const pool =
  global.__zero1Pool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
  });

if (process.env.NODE_ENV !== "production") {
  global.__zero1Pool = pool;
}

/** Executa uma query parametrizada. Use sempre placeholders ($1, $2, ...). */
export async function query<T = any>(text: string, params: any[] = []): Promise<T[]> {
  const result = await pool.query(text, params);
  return result.rows as T[];
}

/** Executa uma query e retorna só a primeira linha (ou null). */
export async function queryOne<T = any>(text: string, params: any[] = []): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

/**
 * Executa uma função dentro de uma transação (BEGIN/COMMIT/ROLLBACK).
 * Use para qualquer operação que precise gravar em mais de uma tabela de
 * forma atômica (ex.: criar pedido + itens + baixar estoque).
 */
export async function withTransaction<T>(fn: (client: import("pg").PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
