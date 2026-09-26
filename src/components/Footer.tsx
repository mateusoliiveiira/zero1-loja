import Link from "next/link";
import {
  IconeFacebook,
  IconeInstagram,
  IconeMapa,
  IconeRelogio,
  IconeTelefone,
  IconeWhatsApp,
} from "@/components/icons";
import WhatsAppContatoLink from "@/components/WhatsAppContatoLink";
import type { CategoriaNav } from "@/components/Header";

export interface FooterProps {
  categorias: CategoriaNav[];
  nomeLoja: string;
  instagram: string;
  telefone: string;
  endereco: string;
  horario: string;
  descricao: string;
}

export default function Footer({
  categorias,
  nomeLoja,
  instagram,
  telefone,
  endereco,
  horario,
  descricao,
}: FooterProps) {
  const anoAtual = new Date().getFullYear();
  const instagramUrl = `https://www.instagram.com/${instagram.replace(/^@/, "")}`;

  return (
    <footer className="footer" id="contato-loja">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-marca">
            <img src="/images/logo.svg" alt={nomeLoja} />
            <p>{descricao}</p>
            <div className="footer-social">
              <a href={instagramUrl} target="_blank" rel="noopener" aria-label="Instagram">
                <IconeInstagram />
              </a>
              <a href="https://www.facebook.com/Zer01Conceito/" target="_blank" rel="noopener" aria-label="Facebook">
                <IconeFacebook />
              </a>
              <WhatsAppContatoLink aria-label="WhatsApp" nomeLoja={nomeLoja}>
                <IconeWhatsApp />
              </WhatsAppContatoLink>
            </div>
          </div>

          <div>
            <h4>Links rápidos</h4>
            <div className="footer-links">
              <Link href="/">Início</Link>
              <Link href="/produtos">Todos os produtos</Link>
              <Link href="/carrinho">Carrinho</Link>
              <Link href="/ofertas">Promoções</Link>
            </div>
          </div>

          <div>
            <h4>Categorias</h4>
            <div className="footer-links">
              {categorias.map((cat) => (
                <Link key={cat.slug} href={`/produtos?categoria=${cat.slug}`}>
                  {cat.nome}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h4>Contato</h4>
            <ul className="footer-info">
              <li>
                <IconeMapa />
                <span>{endereco}</span>
              </li>
              <li>
                <IconeTelefone />
                <span>{telefone}</span>
              </li>
              <li>
                <IconeRelogio />
                <span>{horario}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          © <span>{anoAtual}</span> <span>{nomeLoja}</span>. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
