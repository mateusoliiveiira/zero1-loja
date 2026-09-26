"use client";

/**
 * Carrinho de compras — persistido em LocalStorage no navegador do cliente.
 * Porta a mesma lógica do antigo `js/app.js`/`js/carrinho.js` para um
 * Context do React, mantendo os mesmos conceitos (chave única por
 * produto+tamanho+cor, soma de quantidades, etc).
 *
 * IMPORTANTE: o preço aqui é só para exibição. Na hora de finalizar o
 * pedido (`/api/checkout`), o servidor busca o produto de novo no banco e
 * recalcula tudo — o preço salvo no carrinho do navegador nunca é confiado.
 */
import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";

const CHAVE_CARRINHO = "zero1_carrinho";

export interface CartItem {
  chave: string;
  produtoId: string;
  nome: string;
  slug: string;
  imagem: string | null;
  preco: number; // preço efetivo (promocional se houver) no momento em que foi adicionado
  tamanho: string | null;
  cor: string | null;
  quantidade: number;
  tamanhosDisponiveis: string[];
  coresDisponiveis: string[];
  estoque: number;
}

interface CartContextValue {
  itens: CartItem[];
  totalItens: number;
  subtotal: number;
  pronto: boolean; // true depois de carregar do localStorage (evita flash/mismatch)
  adicionarItem: (produto: {
    id: string;
    nome: string;
    slug: string;
    imagem: string | null;
    preco: number;
    precoPromocional: number | null;
    tamanhos: string[];
    cores: string[];
    estoque: number;
  }, tamanho: string | null, cor: string | null, quantidade: number) => void;
  removerItem: (chave: string) => void;
  atualizarQuantidade: (chave: string, quantidade: number) => void;
  atualizarVariacao: (chave: string, tamanho: string | null, cor: string | null) => void;
  limparCarrinho: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function gerarChaveItem(produtoId: string, tamanho: string | null, cor: string | null) {
  return `${produtoId}__${tamanho || "unico"}__${cor || "unica"}`;
}

function lerStorage(): CartItem[] {
  try {
    const bruto = localStorage.getItem(CHAVE_CARRINHO);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
}

function salvarStorage(itens: CartItem[]) {
  try {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(itens));
  } catch {
    // localStorage indisponível (modo privado, etc.) — o carrinho segue funcionando só na memória.
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<CartItem[]>([]);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    setItens(lerStorage());
    setPronto(true);
  }, []);

  useEffect(() => {
    if (pronto) salvarStorage(itens);
  }, [itens, pronto]);

  // Mantém o carrinho sincronizado entre abas abertas do navegador.
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key === CHAVE_CARRINHO) setItens(lerStorage());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const totalItens = itens.reduce((t, i) => t + i.quantidade, 0);
    const subtotal = itens.reduce((t, i) => t + i.preco * i.quantidade, 0);

    return {
      itens,
      totalItens,
      subtotal,
      pronto,
      adicionarItem: (produto, tamanho, cor, quantidade) => {
        setItens((atual) => {
          const chave = gerarChaveItem(produto.id, tamanho, cor);
          const precoEfetivo = produto.precoPromocional ?? produto.preco;
          const existente = atual.find((i) => i.chave === chave);
          if (existente) {
            return atual.map((i) =>
              i.chave === chave ? { ...i, quantidade: i.quantidade + quantidade } : i
            );
          }
          const novo: CartItem = {
            chave,
            produtoId: produto.id,
            nome: produto.nome,
            slug: produto.slug,
            imagem: produto.imagem,
            preco: precoEfetivo,
            tamanho,
            cor,
            quantidade,
            tamanhosDisponiveis: produto.tamanhos,
            coresDisponiveis: produto.cores,
            estoque: produto.estoque,
          };
          return [...atual, novo];
        });
      },
      removerItem: (chave) => {
        setItens((atual) => atual.filter((i) => i.chave !== chave));
      },
      atualizarQuantidade: (chave, quantidade) => {
        setItens((atual) =>
          atual.map((i) => (i.chave === chave ? { ...i, quantidade: Math.max(1, quantidade) } : i))
        );
      },
      atualizarVariacao: (chave, tamanho, cor) => {
        setItens((atual) => {
          const item = atual.find((i) => i.chave === chave);
          if (!item) return atual;
          const novaChave = gerarChaveItem(item.produtoId, tamanho, cor);
          const duplicado = atual.find((i) => i.chave === novaChave && i.chave !== chave);
          if (duplicado) {
            return atual
              .filter((i) => i.chave !== chave)
              .map((i) =>
                i.chave === novaChave ? { ...i, quantidade: i.quantidade + item.quantidade } : i
              );
          }
          return atual.map((i) =>
            i.chave === chave ? { ...i, tamanho, cor, chave: novaChave } : i
          );
        });
      },
      limparCarrinho: () => setItens([]),
    };
  }, [itens, pronto]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart precisa ser usado dentro de <CartProvider>");
  return ctx;
}
