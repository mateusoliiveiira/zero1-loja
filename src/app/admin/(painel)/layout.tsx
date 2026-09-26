import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Sidebar from "@/components/admin/Sidebar";

/**
 * Casca do painel (sidebar + área de conteúdo) para todas as páginas
 * autenticadas. O `middleware.ts` já bloqueia o acesso sem sessão, mas
 * conferimos de novo aqui (defesa em profundidade) para poder exibir o
 * nome/e-mail do administrador logado.
 */
export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect("/admin/login");
  }

  return (
    <div className="admin-shell">
      <Sidebar nomeAdmin={session.user.name || "Administrador"} emailAdmin={session.user.email || ""} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
