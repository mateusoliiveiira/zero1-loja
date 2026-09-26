"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";

const LINKS = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/produtos", label: "Produtos" },
  { href: "/admin/categorias", label: "Categorias" },
  { href: "/admin/pedidos", label: "Pedidos" },
  { href: "/admin/estoque", label: "Estoque" },
  { href: "/admin/clientes", label: "Clientes" },
  { href: "/admin/configuracoes", label: "Configurações" },
];

export default function Sidebar({ nomeAdmin, emailAdmin }: { nomeAdmin: string; emailAdmin: string }) {
  const pathname = usePathname();
  const [aberta, setAberta] = useState(false);

  return (
    <>
      <button className="admin-btn-menu-mobile" onClick={() => setAberta(true)} aria-label="Abrir menu">
        ☰ Menu
      </button>

      {aberta && (
        <div
          onClick={() => setAberta(false)}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 40 }}
        />
      )}

      <aside className={`admin-sidebar${aberta ? " aberta" : ""}`}>
        <div className="admin-sidebar-logo">
          ZERO<span>1</span> ADMIN
        </div>
        <nav style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`admin-nav-link${pathname?.startsWith(link.href) ? " ativo" : ""}`}
              onClick={() => setAberta(false)}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/" className="admin-nav-link" target="_blank">
            Ver loja ↗
          </Link>
        </nav>

        <div className="admin-sidebar-rodape">
          <div className="admin-sidebar-usuario">
            <strong style={{ color: "var(--branco)" }}>{nomeAdmin}</strong>
            <br />
            {emailAdmin}
          </div>
          <button
            className="btn btn-secundario btn-bloco"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
          >
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}
