import Link from "next/link";
import { listCategories } from "@/lib/repositories/categories";
import { listProducts } from "@/lib/repositories/products";
import { getStoreSettings } from "@/lib/repositories/settings";
import { toProductCardData } from "@/lib/product-mapper";
import ProductCard from "@/components/ProductCard";
import WhatsAppContatoLink from "@/components/WhatsAppContatoLink";
import { IconeInstagram, IconeMapa, IconeRelogio, IconeTelefone, IconeWhatsApp } from "@/components/icons";

// Sempre renderizada no servidor a cada visita — os produtos em destaque,
// novidades, categorias e dados da loja vêm direto do banco (nunca de um
// build estático desatualizado).
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categorias, settings, destaquesRes, novidadesRes] = await Promise.all([
    listCategories(),
    getStoreSettings(),
    listProducts({ destaqueOnly: true, perPage: 4, sort: "recentes" }),
    listProducts({ perPage: 4, sort: "recentes" }),
  ]);

  const destaques = (destaquesRes.produtos.length ? destaquesRes.produtos : novidadesRes.produtos).map(
    toProductCardData
  );
  const novidades = novidadesRes.produtos.map(toProductCardData);

  return (
    <>
      {/* ===================== HERO ===================== */}
      <section className="hero" style={{ ["--hero-img" as any]: "url('/images/hero-banner.jpg')" }}>
        <div className="container">
          <div className="hero-conteudo">
            <span className="hero-tagline">Streetwear autêntico</span>
            <h1>
              ZER<span>01</span> CONCEITO
            </h1>
            <p>
              Você é o 01 da parada. Peças com atitude, caimento perfeito e a essência streetwear que não
              segue padrão — cria o próprio.
            </p>
            <div className="hero-acoes">
              <Link href="/produtos" className="btn btn-primario btn-lg">
                Comprar agora
              </Link>
              <Link href="/produtos" className="btn btn-outline btn-lg">
                Ver catálogo completo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== CATEGORIAS ===================== */}
      <section className="secao">
        <div className="container">
          <div className="secao-titulo">
            <div>
              <h2>
                Compre por <span>categoria</span>
              </h2>
              <p className="secao-subtitulo">Encontre exatamente o que você procura.</p>
            </div>
          </div>
          <div className="categorias-grid">
            {categorias.map((cat) => (
              <Link key={cat.slug} className="categoria-card" href={`/produtos?categoria=${cat.slug}`}>
                {cat.imagemUrl && <img src={cat.imagemUrl} alt={cat.nome} loading="lazy" />}
                <span>{cat.nome}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== DESTAQUES ===================== */}
      <section className="secao" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="secao-titulo">
            <div>
              <h2>
                Produtos em <span>destaque</span>
              </h2>
              <p className="secao-subtitulo">Seleção especial das peças mais desejadas da coleção.</p>
            </div>
            <Link href="/produtos" className="link-ver-tudo">
              Ver catálogo completo →
            </Link>
          </div>
          <div className="produtos-grid">
            {destaques.map((p) => (
              <ProductCard key={p.id} produto={p} />
            ))}
          </div>
        </div>
      </section>

      {/* ===================== NOVIDADES ===================== */}
      <section className="secao" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="secao-titulo">
            <div>
              <h2>
                Chegou <span>agora</span>
              </h2>
              <p className="secao-subtitulo">As últimas novidades pra você garantir antes que esgote.</p>
            </div>
            <Link href="/produtos?ordenar=recentes" className="link-ver-tudo">
              Ver todas →
            </Link>
          </div>
          <div className="produtos-grid">
            {novidades.map((p) => (
              <ProductCard key={p.id} produto={p} novidade />
            ))}
          </div>
        </div>
      </section>

      {/* ===================== CTA WHATSAPP ===================== */}
      <section className="cta-faixa">
        <div className="container">
          <h2>Ficou com alguma dúvida?</h2>
          <p>Fale direto com a gente pelo WhatsApp e monte seu pedido com a nossa ajuda.</p>
          <WhatsAppContatoLink className="btn btn-primario btn-lg" nomeLoja={settings.nomeLoja}>
            <IconeWhatsApp /> Falar no WhatsApp
          </WhatsAppContatoLink>
        </div>
      </section>

      {/* ===================== INFO DA LOJA ===================== */}
      <section className="info-loja">
        <div className="container secao">
          <div className="info-loja-grid">
            <div className="info-loja-item">
              <div className="info-loja-icone">
                <IconeMapa />
              </div>
              <div>
                <h3>Endereço</h3>
                <p>{settings.endereco}</p>
              </div>
            </div>
            <div className="info-loja-item">
              <div className="info-loja-icone">
                <IconeRelogio />
              </div>
              <div>
                <h3>Horário de funcionamento</h3>
                <p>{settings.horario}</p>
              </div>
            </div>
            <div className="info-loja-item">
              <div className="info-loja-icone">
                <IconeInstagram />
              </div>
              <div>
                <h3>Instagram</h3>
                <a
                  href={`https://www.instagram.com/${settings.instagram.replace(/^@/, "")}`}
                  target="_blank"
                  rel="noopener"
                >
                  {settings.instagram}
                </a>
              </div>
            </div>
            <div className="info-loja-item">
              <div className="info-loja-icone">
                <IconeTelefone />
              </div>
              <div>
                <h3>WhatsApp</h3>
                <WhatsAppContatoLink nomeLoja={settings.nomeLoja}>{settings.telefone}</WhatsAppContatoLink>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
