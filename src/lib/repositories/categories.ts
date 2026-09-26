import { pool, query, queryOne } from "@/lib/db";
import { generateId } from "@/lib/id";

export interface Category {
  id: string;
  nome: string;
  slug: string;
  imagemUrl: string | null;
  ativo: boolean;
  ordem: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryWithCount extends Category {
  produtosCount: number;
}

/** Lista categorias. Por padrão só as ativas (uso na loja pública). */
export async function listCategories(opts: { includeInativas?: boolean } = {}): Promise<Category[]> {
  if (opts.includeInativas) {
    return query<Category>(`SELECT * FROM categories ORDER BY "ordem" ASC, "nome" ASC`);
  }
  return query<Category>(
    `SELECT * FROM categories WHERE "ativo" = true ORDER BY "ordem" ASC, "nome" ASC`
  );
}

/** Lista categorias com a contagem de produtos vinculados (para o admin). */
export async function listCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  return query<CategoryWithCount>(`
    SELECT c.*, COUNT(p.id)::int AS "produtosCount"
    FROM categories c
    LEFT JOIN products p ON p."categoriaId" = c.id
    GROUP BY c.id
    ORDER BY c."ordem" ASC, c."nome" ASC
  `);
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  return queryOne<Category>(`SELECT * FROM categories WHERE "slug" = $1`, [slug]);
}

export async function getCategoryById(id: string): Promise<Category | null> {
  return queryOne<Category>(`SELECT * FROM categories WHERE "id" = $1`, [id]);
}

export async function createCategory(data: {
  nome: string;
  slug: string;
  ativo?: boolean;
  ordem?: number;
  imagemUrl?: string | null;
}): Promise<Category> {
  const id = generateId();
  const row = await queryOne<Category>(
    `INSERT INTO categories ("id", "nome", "slug", "ativo", "ordem", "imagemUrl", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, NOW())
     RETURNING *`,
    [id, data.nome, data.slug, data.ativo ?? true, data.ordem ?? 0, data.imagemUrl ?? null]
  );
  return row as Category;
}

export async function updateCategory(
  id: string,
  data: Partial<{ nome: string; slug: string; ativo: boolean; ordem: number; imagemUrl: string | null }>
): Promise<Category | null> {
  const fields = Object.keys(data) as (keyof typeof data)[];
  if (fields.length === 0) return getCategoryById(id);

  const setClauses = fields.map((field, idx) => `"${field}" = $${idx + 2}`);
  const values = fields.map((field) => data[field]);

  return queryOne<Category>(
    `UPDATE categories SET ${setClauses.join(", ")}, "updatedAt" = NOW()
     WHERE "id" = $1 RETURNING *`,
    [id, ...values]
  );
}

/** Retorna quantos produtos usam esta categoria (para bloquear exclusão). */
export async function countProductsInCategory(categoryId: string): Promise<number> {
  const row = await queryOne<{ count: string }>(
    `SELECT COUNT(*) AS count FROM products WHERE "categoriaId" = $1`,
    [categoryId]
  );
  return row ? parseInt(row.count, 10) : 0;
}

/**
 * Exclui uma categoria. Nunca permite excluir se houver produtos vinculados
 * (regra explícita: "não permitir apagar categoria de forma que quebre
 * produtos relacionados"). Retorna { ok: false } com o motivo se bloqueado.
 */
export async function deleteCategory(id: string): Promise<{ ok: true } | { ok: false; motivo: string }> {
  const count = await countProductsInCategory(id);
  if (count > 0) {
    return {
      ok: false,
      motivo: `Não é possível excluir: existem ${count} produto(s) nesta categoria. Mova ou exclua os produtos primeiro, ou apenas desative a categoria.`,
    };
  }
  await pool.query(`DELETE FROM categories WHERE "id" = $1`, [id]);
  return { ok: true };
}
