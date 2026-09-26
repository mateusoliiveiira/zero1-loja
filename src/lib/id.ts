/**
 * Gerador de IDs para inserts feitos via SQL cru (`pg`).
 *
 * Quando o `@prisma/client` é usado normalmente (fora deste sandbox), o
 * Prisma gera automaticamente um `cuid()` para cada novo registro. Como aqui
 * os inserts são feitos manualmente em `src/lib/repositories/*.ts`, geramos
 * o ID em código antes do INSERT usando `crypto.randomUUID()` (nativo do
 * Node, sem dependências extras). O formato final do ID é irrelevante para
 * o funcionamento do sistema — a coluna é `TEXT` em ambos os casos.
 */
import { randomUUID } from "crypto";

export function generateId(): string {
  return randomUUID();
}
