/**
 * Seed do banco de dados da Zer01 Conceito / ZERO1.
 *
 * Idempotente: pode ser rodado mais de uma vez sem duplicar dados nem apagar
 * nada (usa "criar se não existir" para categorias/produtos, e upsert para
 * admin/configurações). Isso respeita a regra de nunca fazer resets nem
 * alterações destrutivas no banco.
 *
 * Fonte dos produtos de exemplo: o antigo `data/produtos.json` do catálogo
 * estático (mantém o mesmo catálogo que a loja já tinha).
 *
 * Rodar com: npm run db:seed
 */
import { readFileSync } from "fs";
import path from "path";

// Carrega variáveis do .env (Node 22+: suporte nativo, sem depender do pacote "dotenv").
// IMPORTANTE: isso precisa rodar ANTES de carregar "../src/lib/db" (que lê
// process.env.DATABASE_URL no momento em que o módulo é carregado). Um
// `import` estático no topo do arquivo seria "hoisted" pelo ES Modules e
// rodaria antes deste loadEnvFile — por isso usamos `require()` (este
// arquivo é transpilado para CommonJS pelo tsx), que é síncrono e roda na
// ordem exata em que aparece no código.
try {
  process.loadEnvFile(path.join(process.cwd(), ".env"));
} catch {
  // Se não houver .env (ex.: variáveis já exportadas no ambiente), seguimos em frente.
}

/* eslint-disable @typescript-eslint/no-var-requires */
const { pool } = require("../src/lib/db") as typeof import("../src/lib/db");
const { getCategoryBySlug, createCategory, updateCategory } =
  require("../src/lib/repositories/categories") as typeof import("../src/lib/repositories/categories");
const { getProductBySlug, createProduct } =
  require("../src/lib/repositories/products") as typeof import("../src/lib/repositories/products");
const { createAdminUser } =
  require("../src/lib/repositories/admin-users") as typeof import("../src/lib/repositories/admin-users");
const { updateStoreSettings, getStoreSettings } =
  require("../src/lib/repositories/settings") as typeof import("../src/lib/repositories/settings");

function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // remove acentos
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

interface LegacyProduct {
  id: number;
  nome: string;
  categoria: string;
  preco: number;
  precoOriginal: number | null;
  descricao: string;
  imagem: string;
  imagens: string[];
  tamanhos: string[];
  cores: string[];
  estoque: number;
  novidade: boolean;
  promocao: boolean;
  destaque: boolean;
  dataCadastro: string;
}

const CATEGORIAS = [
  { nome: "Camisetas", ordem: 1, imagemUrl: "/images/cat-camisetas.jpg" },
  { nome: "Calças", ordem: 2, imagemUrl: "/images/cat-calcas.jpg" },
  { nome: "Shorts", ordem: 3, imagemUrl: "/images/cat-shorts.jpg" },
  { nome: "Moletons", ordem: 4, imagemUrl: "/images/cat-moletons.jpg" },
  { nome: "Jaquetas", ordem: 5, imagemUrl: "/images/cat-jaquetas.jpg" },
  { nome: "Acessórios", ordem: 6, imagemUrl: "/images/cat-acessorios.jpg" },
];

async function seedCategorias(): Promise<Map<string, string>> {
  const slugToId = new Map<string, string>();
  for (const cat of CATEGORIAS) {
    const slug = slugify(cat.nome);
    let existing = await getCategoryBySlug(slug);
    if (!existing) {
      existing = await createCategory({
        nome: cat.nome,
        slug,
        ordem: cat.ordem,
        ativo: true,
        imagemUrl: cat.imagemUrl,
      });
      console.log(`  + categoria criada: ${cat.nome}`);
    } else if (!existing.imagemUrl) {
      existing = (await updateCategory(existing.id, { imagemUrl: cat.imagemUrl })) ?? existing;
      console.log(`  ~ categoria atualizada (imagem): ${cat.nome}`);
    } else {
      console.log(`  = categoria já existe: ${cat.nome}`);
    }
    slugToId.set(cat.nome, existing.id);
  }
  return slugToId;
}

async function seedProdutos(categoriaIdPorNome: Map<string, string>) {
  const jsonPath = path.join(process.cwd(), "data", "produtos.json");
  const raw = readFileSync(jsonPath, "utf-8");
  const produtosLegado: LegacyProduct[] = JSON.parse(raw);

  const slugsUsados = new Set<string>();

  for (const legado of produtosLegado) {
    let slug = slugify(legado.nome);
    if (slugsUsados.has(slug)) slug = `${slug}-${legado.id}`;
    slugsUsados.add(slug);

    const existing = await getProductBySlug(slug, { ativoOnly: false });
    if (existing) {
      console.log(`  = produto já existe: ${legado.nome}`);
      continue;
    }

    const categoriaId = categoriaIdPorNome.get(legado.categoria);
    if (!categoriaId) {
      console.warn(`  ! categoria "${legado.categoria}" não encontrada, pulando produto "${legado.nome}"`);
      continue;
    }

    // No catálogo antigo, quando há "precoOriginal", o campo "preco" já é o
    // valor COM desconto. No novo schema, "preco" é o preço cheio (regular) e
    // "precoPromocional" é o valor promocional (menor). Por isso invertemos:
    const precoRegular = legado.precoOriginal ?? legado.preco;
    const precoPromocional = legado.precoOriginal ? legado.preco : null;

    const imagens = (legado.imagens?.length ? legado.imagens : [legado.imagem])
      .filter(Boolean)
      .map((img) => (img.startsWith("/") ? img : `/${img}`));

    await createProduct({
      nome: legado.nome,
      slug,
      descricao: legado.descricao,
      marca: "Zer01 Conceito",
      preco: precoRegular,
      precoPromocional,
      estoque: legado.estoque,
      estoqueMinimo: 3,
      tamanhos: legado.tamanhos ?? [],
      cores: legado.cores ?? [],
      ativo: true,
      destaque: !!legado.destaque,
      categoriaId,
      imagens,
    });
    console.log(`  + produto criado: ${legado.nome}`);
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const senha = process.env.ADMIN_PASSWORD;
  if (!email || !senha) {
    console.warn("  ! ADMIN_EMAIL / ADMIN_PASSWORD não definidos no .env — administrador não foi criado.");
    return;
  }
  await createAdminUser({ nome: "Administrador ZERO1", email, senha });
  console.log(`  + administrador pronto: ${email}`);
}

async function seedSettings() {
  const atual = await getStoreSettings();
  await updateStoreSettings({
    nomeLoja: atual.nomeLoja || "ZERO1",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || atual.whatsapp,
    telefone: atual.telefone || "(18) 99735-5262",
    endereco: atual.endereco || "Rua Acre, 45",
    horario: atual.horario || "Segunda a Sábado, das 9h às 19h",
    instagram: atual.instagram || "@zer01conceito",
    descricao: atual.descricao || "ZER01 CONCEITO, você é o 01 da parada!",
  });
  console.log("  + configurações da loja gravadas");
}

async function main() {
  console.log("Seed ZERO1 — iniciando...");
  console.log("- Categorias:");
  const categoriaIdPorNome = await seedCategorias();
  console.log("- Produtos:");
  await seedProdutos(categoriaIdPorNome);
  console.log("- Administrador:");
  await seedAdmin();
  console.log("- Configurações da loja:");
  await seedSettings();
  console.log("Seed concluído com sucesso.");
}

main()
  .catch((err) => {
    console.error("Erro ao rodar o seed:", err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
