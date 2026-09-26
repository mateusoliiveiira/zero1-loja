import { z } from "zod";

/** Aceita um textarea com uma URL de imagem por linha e devolve um array limpo. */
export function parseLinhas(valor: string): string[] {
  return valor
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export const productFormSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome do produto."),
  slug: z
    .string()
    .trim()
    .min(2, "Informe o slug (URL) do produto.")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug inválido: use apenas letras minúsculas, números e hífens."),
  descricao: z.string().trim().min(10, "Descreva o produto com pelo menos 10 caracteres."),
  marca: z.string().trim().min(1, "Informe a marca.").default("Zer01 Conceito"),
  preco: z.coerce.number().positive("O preço deve ser maior que zero."),
  precoPromocional: z
    .union([z.coerce.number().positive(), z.literal(""), z.null()])
    .optional()
    .transform((v) => (v === "" || v == null ? null : v)),
  estoque: z.coerce.number().int().min(0, "O estoque não pode ser negativo."),
  estoqueMinimo: z.coerce.number().int().min(0).default(3),
  categoriaId: z.string().min(1, "Selecione uma categoria."),
  tamanhos: z.string().optional().default(""), // "P, M, G" — convertido antes de salvar
  cores: z.string().optional().default(""),
  imagens: z.string().optional().default(""), // uma URL por linha
  ativo: z.coerce.boolean().default(true),
  destaque: z.coerce.boolean().default(false),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export const categoryFormSchema = z.object({
  nome: z.string().trim().min(2, "Informe o nome da categoria."),
  slug: z
    .string()
    .trim()
    .min(2, "Informe o slug da categoria.")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Slug inválido: use apenas letras minúsculas, números e hífens."),
  ordem: z.coerce.number().int().default(0),
  ativo: z.coerce.boolean().default(true),
  imagemUrl: z.string().trim().optional().default(""),
});

export const settingsFormSchema = z.object({
  nomeLoja: z.string().trim().min(1, "Informe o nome da loja."),
  whatsapp: z
    .string()
    .trim()
    .min(8, "Informe o WhatsApp com DDI+DDD (ex.: 5518999999999).")
    .regex(/^\d+$/, "Use apenas números (DDI+DDD+número), sem espaços ou símbolos."),
  telefone: z.string().trim().min(8, "Informe o telefone de exibição."),
  endereco: z.string().trim().min(3, "Informe o endereço."),
  horario: z.string().trim().min(3, "Informe o horário de funcionamento."),
  instagram: z.string().trim().min(1, "Informe o usuário do Instagram."),
  descricao: z.string().trim().min(3, "Informe a descrição/slogan da loja."),
});
