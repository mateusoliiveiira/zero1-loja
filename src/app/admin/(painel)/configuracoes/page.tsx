import { getStoreSettings } from "@/lib/repositories/settings";
import ConfiguracoesForm from "@/components/admin/ConfiguracoesForm";

export const metadata = { title: "Configurações" };

export default async function AdminConfiguracoesPage() {
  const settings = await getStoreSettings();

  return (
    <>
      <div className="admin-topo">
        <div>
          <h1>Configurações da loja</h1>
          <p>Dados usados no site (cabeçalho, rodapé, WhatsApp, SEO).</p>
        </div>
      </div>
      <ConfiguracoesForm valoresIniciais={settings} />
    </>
  );
}
