import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/repositories/settings";
import CheckoutClient from "@/components/CheckoutClient";

export const metadata: Metadata = {
  title: "Finalizar pedido",
  description: "Finalize seu pedido ZERO1 — retirada na loja, confirmação pelo WhatsApp.",
};

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const settings = await getStoreSettings();
  return <CheckoutClient endereco={settings.endereco} horario={settings.horario} />;
}
