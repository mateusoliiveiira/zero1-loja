import { queryOne } from "@/lib/db";

export interface StoreSettings {
  id: string;
  nomeLoja: string;
  whatsapp: string;
  telefone: string;
  endereco: string;
  horario: string;
  instagram: string;
  descricao: string;
  updatedAt: Date;
}

/** Busca a linha única de configurações. Se não existir ainda, retorna um fallback seguro. */
export async function getStoreSettings(): Promise<StoreSettings> {
  const row = await queryOne<StoreSettings>(`SELECT * FROM store_settings WHERE "id" = 'default'`);
  if (row) return row;
  return {
    id: "default",
    nomeLoja: "ZERO1",
    whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "",
    telefone: "",
    endereco: "Rua Acre, 45",
    horario: "Seg. a Sáb. das 9h às 19h",
    instagram: "@zer01conceito",
    descricao: "ZER01 CONCEITO, você é o 01 da parada!",
    updatedAt: new Date(),
  };
}

export async function updateStoreSettings(
  data: Partial<Omit<StoreSettings, "id" | "updatedAt">>
): Promise<StoreSettings> {
  const fields = Object.keys(data) as (keyof typeof data)[];
  if (fields.length === 0) return getStoreSettings();

  const setClauses = fields.map((field, idx) => `"${field}" = $${idx + 1}`);
  const values = fields.map((field) => data[field]);

  const row = await queryOne<StoreSettings>(
    `INSERT INTO store_settings ("id", ${fields.map((f) => `"${f}"`).join(", ")}, "updatedAt")
     VALUES ('default', ${fields.map((_, i) => `$${i + 1}`).join(", ")}, NOW())
     ON CONFLICT ("id") DO UPDATE SET ${setClauses.map((c) => `${c}`).join(", ")}, "updatedAt" = NOW()
     RETURNING *`,
    values
  );
  return row as StoreSettings;
}
