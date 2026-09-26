import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { CartProvider } from "@/lib/cart-context";
import { FavoritesProvider } from "@/lib/favorites-context";
import { listCategories } from "@/lib/repositories/categories";
import { getStoreSettings } from "@/lib/repositories/settings";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// O cabeçalho/rodapé mostram categorias e dados da loja vindos do banco
// (editáveis pelo admin) — mantemos este layout sempre dinâmico para que uma
// mudança no admin apareça imediatamente, sem precisar de um novo build.
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: `${settings.nomeLoja} — ${settings.descricao}`,
      template: `%s — ${settings.nomeLoja}`,
    },
    description: settings.descricao,
    openGraph: {
      title: settings.nomeLoja,
      description: settings.descricao,
      url: SITE_URL,
      siteName: settings.nomeLoja,
      images: ["/images/hero-banner.jpg"],
      locale: "pt_BR",
      type: "website",
    },
  };
}

export default async function LojaLayout({ children }: { children: React.ReactNode }) {
  const [categorias, settings] = await Promise.all([listCategories(), getStoreSettings()]);
  const categoriasNav = categorias.map((c) => ({ nome: c.nome, slug: c.slug }));

  return (
    <FavoritesProvider>
      <CartProvider>
        <Header
          categorias={categoriasNav}
          instagram={settings.instagram}
          telefone={settings.telefone}
          endereco={settings.endereco}
        />
        {children}
        <Footer
          categorias={categoriasNav}
          nomeLoja={settings.nomeLoja}
          instagram={settings.instagram}
          telefone={settings.telefone}
          endereco={settings.endereco}
          horario={settings.horario}
          descricao={settings.descricao}
        />
        <WhatsAppFloat nomeLoja={settings.nomeLoja} />
      </CartProvider>
    </FavoritesProvider>
  );
}
