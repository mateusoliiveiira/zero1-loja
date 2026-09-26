import type { Metadata } from "next";
import "../../css/style.css";

export const metadata: Metadata = {
  title: "ZERO1",
  description: "ZER01 CONCEITO, você é o 01 da parada!",
  icons: { icon: "/images/favicon.svg" },
};

/**
 * Layout raiz: só a casca <html>/<body> + fontes + CSS global. O cabeçalho,
 * rodapé e provedores de carrinho/favoritos ficam no layout da loja
 * (`src/app/(loja)/layout.tsx`), para que o painel administrativo
 * (`/admin/**`) tenha sua própria casca, sem o header/footer da loja.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700;800&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
