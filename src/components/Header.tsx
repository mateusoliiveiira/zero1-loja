"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import {
  IconeBusca,
  IconeCarrinho,
  IconeFechar,
  IconeInstagram,
  IconeMapa,
  IconeTelefone,
} from "@/components/icons";

export interface CategoriaNav {
  nome: string;
  slug: string;
}

export interface HeaderProps {
  categorias: CategoriaNav[];
  instagram: string;
  telefone: string;
  endereco: string;
}

export default function Header({ categorias, instagram, telefone, endereco }: HeaderProps) {
  const [menuAberto, setMenuAberto] = useState(false);
  const { totalItens, pronto } = useCart();
  const router = useRouter();

  function abrirMenu() {
    setMenuAberto(true);
    document.body.style.overflow = "hidden";
  }
  function fecharMenu() {
    setMenuAberto(false);
    document.body.style.overflow = "";
  }

  function buscar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const input = evento.currentTarget.querySelector("input") as HTMLInputElement;
    const termo = input.value.trim();
    fecharMenu();
    router.push(termo ? `/produtos?busca=${encodeURIComponent(termo)}` : "/produtos");
  }

  const contador = pronto && totalItens > 0 ? totalItens : 0;

  return (
    <>
      <header className="header">
        <div className="container">
          <Link href="/" className="logo">
            <img src="/images/logo.svg" alt="ZERO1" />
          </Link>

          <nav className="nav-desktop">
            <ul>
              <li>
                <Link href="/">Início</Link>
              </li>
              <li>
                <Link href="/produtos">Produtos</Link>
              </li>
              <li>
                <Link href="/produtos?ordenar=recentes">Novidades</Link>
              </li>
              <li>
                <Link href="/ofertas">Promoções</Link>
              </li>
              <li>
                <Link href="/#contato-loja">Contato</Link>
              </li>
            </ul>
          </nav>

          <div className="header-acoes">
            <form className="header-busca" onSubmit={buscar}>
              <IconeBusca />
              <input type="search" placeholder="Buscar produtos..." aria-label="Buscar produtos" />
            </form>

            <Link href="/carrinho" className="icone-btn" aria-label="Ver carrinho">
              <IconeCarrinho />
              <span className="contador-carrinho" style={{ display: contador > 0 ? "flex" : "none" }}>
                {contador}
              </span>
            </Link>

            <button className="btn-menu-mobile" aria-label="Abrir menu" onClick={abrirMenu}>
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>

      <div className={`menu-mobile${menuAberto ? " aberto" : ""}`}>
        <div className="menu-mobile-fundo" onClick={fecharMenu}></div>
        <div className="menu-mobile-painel">
          <div className="menu-mobile-topo">
            <img src="/images/logo.svg" alt="ZERO1" style={{ height: 28 }} />
            <button aria-label="Fechar menu" onClick={fecharMenu}>
              <IconeFechar />
            </button>
          </div>

          <form className="menu-mobile-busca" onSubmit={buscar}>
            <IconeBusca />
            <input type="search" placeholder="Buscar produtos..." aria-label="Buscar produtos" />
          </form>

          <nav>
            <ul>
              <li>
                <Link href="/" onClick={fecharMenu}>
                  Início
                </Link>
              </li>
              <li>
                <Link href="/produtos" onClick={fecharMenu}>
                  Todos os produtos
                </Link>
              </li>
              {categorias.map((cat) => (
                <li key={cat.slug}>
                  <Link href={`/produtos?categoria=${cat.slug}`} onClick={fecharMenu}>
                    {cat.nome}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/produtos?ordenar=recentes" onClick={fecharMenu}>
                  Novidades
                </Link>
              </li>
              <li>
                <Link href="/ofertas" onClick={fecharMenu}>
                  Promoções
                </Link>
              </li>
              <li>
                <Link href="/favoritos" onClick={fecharMenu}>
                  Favoritos
                </Link>
              </li>
              <li>
                <Link href="/carrinho" onClick={fecharMenu}>
                  Carrinho
                </Link>
              </li>
            </ul>
          </nav>

          <div className="menu-mobile-rodape">
            <a href={`https://www.instagram.com/${instagram.replace(/^@/, "")}`} target="_blank" rel="noopener">
              <IconeInstagram />
              <span>{instagram}</span>
            </a>
            <a href={`tel:${telefone.replace(/\D/g, "")}`}>
              <IconeTelefone />
              <span>{telefone}</span>
            </a>
            <span>
              <IconeMapa />
              <span>{endereco}</span>
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
