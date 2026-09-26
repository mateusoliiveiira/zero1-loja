import WhatsAppContatoLink from "@/components/WhatsAppContatoLink";
import { IconeWhatsApp } from "@/components/icons";

export default function WhatsAppFloat({ nomeLoja }: { nomeLoja: string }) {
  return (
    <WhatsAppContatoLink className="whatsapp-flutuante" aria-label="Fale conosco no WhatsApp" nomeLoja={nomeLoja}>
      <IconeWhatsApp />
    </WhatsAppContatoLink>
  );
}
