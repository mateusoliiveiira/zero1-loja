import { queryOne } from "@/lib/db";
import { generateId } from "@/lib/id";
import bcrypt from "bcryptjs";

export interface AdminUser {
  id: string;
  nome: string;
  email: string;
  senhaHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export async function findAdminByEmail(email: string): Promise<AdminUser | null> {
  return queryOne<AdminUser>(`SELECT * FROM admin_users WHERE "email" = $1`, [email.toLowerCase()]);
}

export async function verifyAdminPassword(email: string, senha: string): Promise<AdminUser | null> {
  const admin = await findAdminByEmail(email);
  if (!admin) return null;
  const ok = await bcrypt.compare(senha, admin.senhaHash);
  return ok ? admin : null;
}

/** Usado pelo seed para criar o administrador inicial (ou por uma futura tela de gestão de admins). */
export async function createAdminUser(data: { nome: string; email: string; senha: string }): Promise<AdminUser> {
  const senhaHash = await bcrypt.hash(data.senha, 10);
  const id = generateId();
  const row = await queryOne<AdminUser>(
    `INSERT INTO admin_users ("id","nome","email","senhaHash","updatedAt")
     VALUES ($1,$2,$3,$4,NOW())
     ON CONFLICT ("email") DO UPDATE SET "senhaHash" = EXCLUDED."senhaHash", "nome" = EXCLUDED."nome", "updatedAt" = NOW()
     RETURNING *`,
    [id, data.nome, data.email.toLowerCase(), senhaHash]
  );
  return row as AdminUser;
}
