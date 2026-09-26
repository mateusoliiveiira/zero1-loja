import "./admin.css";
import SessionProviderWrapper from "@/components/admin/SessionProviderWrapper";

export const metadata = {
  title: "Painel administrativo — ZERO1",
  robots: { index: false, follow: false },
};

// O admin nunca deve ser cacheado/estático: estoque, pedidos e métricas
// mudam a todo momento.
export const dynamic = "force-dynamic";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <SessionProviderWrapper>{children}</SessionProviderWrapper>;
}
