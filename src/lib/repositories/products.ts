import { pool, query, queryOne, withTransaction } from "@/lib/db";
import { generateId } from "@/lib/id";

export interface ProductImage {
  id: string;
  url: string;
  ordem: number;
  productId: string;
}

export interface Product {
  id: string;
  nome: string;
  slug: string;
  descricao: string;
  marca: string;
  preco: number;
  precoPromocional: number | null;
  estoque: number;
  estoqueMinimo: number;
  tamanhos: string[];
  cores: string[];
  ativo: boolean;
  destaque: boolean;
  categoriaId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductWithRelations extends Product {
  imagens: ProductImage[];
  categoria: { id: string; nome: string; slug: string };
}

export type ProductSort = "recentes" | "menor-preco" | "maior-preco" | "nome" | "ofertas";

export interface ProductFilters {
  categoriaSlug?: string;
  precoMin?: number;
  precoMax?: number;
  tamanho?: string;
  cor?: string;
  marca?: string;
  disponivel?: boolean; // só com estoque > 0
  somenteOfertas?: boolean;
  busca?: string; // nome/marca/categoria
  sort?: ProductSort;
  ativoOnly?: boolean; // loja pública sempre true; admin passa false
  destaqueOnly?: boolean;
  page?: number;
  perPage?: number;
}

async function attachRelations(products: Product[]): Promise<ProductWithRelations[]> {
  if (products.length === 0) return [];
  const ids = products.map((p) => p.id);

  const images = await query<ProductImage>(
    `SELECT * FROM product_images WHERE "productId" = ANY($1::text[]) ORDER BY "ordem" ASC`,
    [ids]
  );
  const categoriaIds = [...new Set(products.map((p) => p.categoriaId))];
  const categorias = await query<{ id: string; nome: string; slug: string }>(
    `SELECT id, nome, slug FROM categories WHERE id = ANY($1::text[])`,
    [categoriaIds]
  );
  const catMap = new Map(categorias.map((c) => [c.id, c]));
  const imgMap = new Map<string, ProductImage[]>();
  for (const img of images) {
    if (!imgMap.has(img.productId)) imgMap.set(img.productId, []);
    imgMap.get(img.productId)!.push(img);
  }

  return products.map((p) => ({
    ...p,
    imagens: imgMap.get(p.id) ?? [],
    categoria: catMap.get(p.categoriaId) ?? { id: p.categoriaId, nome: "—", slug: "" },
  }));
}

/** Lista produtos com filtros/ordenação/paginação — tudo resolvido em SQL. */
export async function listProducts(
  filters: ProductFilters = {}
): Promise<{ produtos: ProductWithRelations[]; total: number }> {
  const conditions: string[] = [];
  const values: any[] = [];
  let idx = 1;

  if (filters.ativoOnly !== false) {
    conditions.push(`p."ativo" = true`);
  }
  if (filters.categoriaSlug) {
    conditions.push(`c."slug" = $${idx++}`);
    values.push(filters.categoriaSlug);
  }
  if (filters.precoMin !== undefined) {
    conditions.push(`COALESCE(p."precoPromocional", p."preco") >= $${idx++}`);
    values.push(filters.precoMin);
  }
  if (filters.precoMax !== undefined) {
    conditions.push(`COALESCE(p."precoPromocional", p."preco") <= $${idx++}`);
    values.push(filters.precoMax);
  }
  if (filters.tamanho) {
    conditions.push(`$${idx++} = ANY(p."tamanhos")`);
    values.push(filters.tamanho);
  }
  if (filters.cor) {
    conditions.push(`$${idx++} = ANY(p."cores")`);
    values.push(filters.cor);
  }
  if (filters.marca) {
    conditions.push(`p."marca" = $${idx++}`);
    values.push(filters.marca);
  }
  if (filters.disponivel) {
    conditions.push(`p."estoque" > 0`);
  }
  if (filters.somenteOfertas) {
    conditions.push(`p."precoPromocional" IS NOT NULL`);
  }
  if (filters.destaqueOnly) {
    conditions.push(`p."destaque" = true`);
  }
  if (filters.busca) {
    conditions.push(`(p."nome" ILIKE $${idx} OR p."marca" ILIKE $${idx} OR c."nome" ILIKE $${idx})`);
    values.push(`%${filters.busca}%`);
    idx++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let orderBy = `p."createdAt" DESC`;
  switch (filters.sort) {
    case "menor-preco":
      orderBy = `COALESCE(p."precoPromocional", p."preco") ASC`;
      break;
    case "maior-preco":
      orderBy = `COALESCE(p."precoPromocional", p."preco") DESC`;
      break;
    case "nome":
      orderBy = `p."nome" ASC`;
      break;
    case "ofertas":
      orderBy = `(p."precoPromocional" IS NOT NULL) DESC, p."createdAt" DESC`;
      break;
    case "recentes":
    default:
      orderBy = `p."createdAt" DESC`;
  }

  const countRow = await queryOne<{ count: string }>(
    `SELECT COUNT(*) AS count FROM products p JOIN categories c ON c.id = p."categoriaId" ${whereClause}`,
    values
  );
  const total = countRow ? parseInt(countRow.count, 10) : 0;

  const page = filters.page && filters.page > 0 ? filters.page : 1;
  const perPage = filters.perPage && filters.perPage > 0 ? filters.perPage : 24;
  const offset = (page - 1) * perPage;

  const limitIdx = idx++;
  const offsetIdx = idx++;
  const rows = await query<Product>(
    `SELECT p.* FROM products p JOIN categories c ON c.id = p."categoriaId"
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT $${limitIdx} OFFSET $${offsetIdx}`,
    [...values, perPage, offset]
  );

  const produtos = await attachRelations(rows);
  return { produtos, total };
}

export async function getProductBySlug(slug: string, opts: { ativoOnly?: boolean } = {}): Promise<ProductWithRelations | null> {
  const conditions = [`p."slug" = $1`];
  if (opts.ativoOnly !== false) conditions.push(`p."ativo" = true`);
  const row = await queryOne<Product>(
    `SELECT p.* FROM products p WHERE ${conditions.join(" AND ")}`,
    [slug]
  );
  if (!row) return null;
  const [withRel] = await attachRelations([row]);
  return withRel;
}

export async function getProductById(id: string): Promise<ProductWithRelations | null> {
  const row = await queryOne<Product>(`SELECT * FROM products WHERE "id" = $1`, [id]);
  if (!row) return null;
  const [withRel] = await attachRelations([row]);
  return withRel;
}

/** Marcas distintas cadastradas (para o filtro de marca). */
export async function listBrands(): Promise<string[]> {
  const rows = await query<{ marca: string }>(
    `SELECT DISTINCT "marca" FROM products WHERE "ativo" = true ORDER BY "marca" ASC`
  );
  return rows.map((r) => r.marca);
}

export interface ProductFilterMetadata {
  tamanhos: string[];
  cores: string[];
  marcas: string[];
  precoMaximo: number;
}

const ORDEM_TAMANHOS = ["PP", "P", "M", "G", "GG", "GGG", "Único"];

/** Metadados para montar o painel de filtros do catálogo (tamanhos/cores/marcas/preço máximo). */
export async function getProductFilterMetadata(): Promise<ProductFilterMetadata> {
  const [tamanhosRows, coresRows, marcas, precoRow] = await Promise.all([
    query<{ tamanho: string }>(
      `SELECT DISTINCT unnest("tamanhos") AS tamanho FROM products WHERE "ativo" = true`
    ),
    query<{ cor: string }>(`SELECT DISTINCT unnest("cores") AS cor FROM products WHERE "ativo" = true`),
    listBrands(),
    queryOne<{ max: number }>(
      `SELECT COALESCE(MAX(COALESCE("precoPromocional", "preco")), 0)::float AS max FROM products WHERE "ativo" = true`
    ),
  ]);

  const tamanhos = tamanhosRows.map((r) => r.tamanho).sort((a, b) => {
    const ia = ORDEM_TAMANHOS.indexOf(a);
    const ib = ORDEM_TAMANHOS.indexOf(b);
    if (ia === -1 && ib === -1) return a.localeCompare(b, "pt-BR", { numeric: true });
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });
  const cores = coresRows.map((r) => r.cor).sort((a, b) => a.localeCompare(b, "pt-BR"));

  return {
    tamanhos,
    cores,
    marcas,
    precoMaximo: precoRow?.max ?? 0,
  };
}

export async function listLowStock(): Promise<Product[]> {
  return query<Product>(
    `SELECT * FROM products WHERE "estoque" > 0 AND "estoque" <= "estoqueMinimo" AND "ativo" = true ORDER BY "estoque" ASC`
  );
}

export async function listOutOfStock(): Promise<Product[]> {
  return query<Product>(`SELECT * FROM products WHERE "estoque" = 0 AND "ativo" = true ORDER BY "nome" ASC`);
}

export interface ProductInput {
  nome: string;
  slug: string;
  descricao: string;
  marca?: string;
  preco: number;
  precoPromocional?: number | null;
  estoque?: number;
  estoqueMinimo?: number;
  tamanhos?: string[];
  cores?: string[];
  ativo?: boolean;
  destaque?: boolean;
  categoriaId: string;
  imagens?: string[]; // URLs, em ordem
}

export async function createProduct(data: ProductInput): Promise<ProductWithRelations> {
  return withTransaction(async (client) => {
    const id = generateId();
    const result = await client.query<Product>(
      `INSERT INTO products
        ("id","nome","slug","descricao","marca","preco","precoPromocional","estoque","estoqueMinimo","tamanhos","cores","ativo","destaque","categoriaId","updatedAt")
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())
       RETURNING *`,
      [
        id,
        data.nome,
        data.slug,
        data.descricao,
        data.marca ?? "Zer01 Conceito",
        data.preco,
        data.precoPromocional ?? null,
        data.estoque ?? 0,
        data.estoqueMinimo ?? 3,
        data.tamanhos ?? [],
        data.cores ?? [],
        data.ativo ?? true,
        data.destaque ?? false,
        data.categoriaId,
      ]
    );

    if (data.imagens && data.imagens.length > 0) {
      for (let i = 0; i < data.imagens.length; i++) {
        await client.query(
          `INSERT INTO product_images ("id","url","ordem","productId") VALUES ($1,$2,$3,$4)`,
          [generateId(), data.imagens[i], i, id]
        );
      }
    }

    const [withRel] = await attachRelations([result.rows[0]]);
    return withRel;
  });
}

export async function updateProduct(
  id: string,
  data: Partial<ProductInput>
): Promise<ProductWithRelations | null> {
  return withTransaction(async (client) => {
    const { imagens, ...rest } = data;
    const fields = Object.keys(rest) as (keyof typeof rest)[];

    if (fields.length > 0) {
      const setClauses = fields.map((field, i) => `"${field}" = $${i + 2}`);
      const values = fields.map((field) => (rest as any)[field]);
      await client.query(
        `UPDATE products SET ${setClauses.join(", ")}, "updatedAt" = NOW() WHERE "id" = $1`,
        [id, ...values]
      );
    }

    if (imagens) {
      await client.query(`DELETE FROM product_images WHERE "productId" = $1`, [id]);
      for (let i = 0; i < imagens.length; i++) {
        await client.query(
          `INSERT INTO product_images ("id","url","ordem","productId") VALUES ($1,$2,$3,$4)`,
          [generateId(), imagens[i], i, id]
        );
      }
    }

    const row = await client.query<Product>(`SELECT * FROM products WHERE "id" = $1`, [id]);
    if (row.rows.length === 0) return null;
    const [withRel] = await attachRelations([row.rows[0]]);
    return withRel;
  });
}

export async function toggleProductAtivo(id: string): Promise<Product | null> {
  return queryOne<Product>(
    `UPDATE products SET "ativo" = NOT "ativo", "updatedAt" = NOW() WHERE "id" = $1 RETURNING *`,
    [id]
  );
}

export async function deleteProduct(id: string): Promise<void> {
  await pool.query(`DELETE FROM products WHERE "id" = $1`, [id]);
}
