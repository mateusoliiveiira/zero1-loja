"use client";

/**
 * Favoritos — recurso opcional, 100% client-side via LocalStorage (sem
 * necessidade de conta/login, como pedido). Guardamos um "retrato" simples
 * do produto (não só o id) para poder listar a página de favoritos sem
 * precisar fazer uma requisição extra ao carregar.
 */
import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";

const CHAVE_FAVORITOS = "zero1_favoritos";

export interface FavoriteItem {
  id: string;
  nome: string;
  slug: string;
  imagem: string | null;
  preco: number;
  precoPromocional: number | null;
}

interface FavoritesContextValue {
  favoritos: FavoriteItem[];
  pronto: boolean;
  ehFavorito: (id: string) => boolean;
  alternarFavorito: (produto: FavoriteItem) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | null>(null);

function lerStorage(): FavoriteItem[] {
  try {
    const bruto = localStorage.getItem(CHAVE_FAVORITOS);
    return bruto ? JSON.parse(bruto) : [];
  } catch {
    return [];
  }
}

function salvarStorage(itens: FavoriteItem[]) {
  try {
    localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(itens));
  } catch {
    // ignora se localStorage estiver indisponível
  }
}

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favoritos, setFavoritos] = useState<FavoriteItem[]>([]);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    setFavoritos(lerStorage());
    setPronto(true);
  }, []);

  useEffect(() => {
    if (pronto) salvarStorage(favoritos);
  }, [favoritos, pronto]);

  const value = useMemo<FavoritesContextValue>(
    () => ({
      favoritos,
      pronto,
      ehFavorito: (id) => favoritos.some((f) => f.id === id),
      alternarFavorito: (produto) => {
        setFavoritos((atual) => {
          if (atual.some((f) => f.id === produto.id)) {
            return atual.filter((f) => f.id !== produto.id);
          }
          return [...atual, produto];
        });
      },
    }),
    [favoritos, pronto]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites(): FavoritesContextValue {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites precisa ser usado dentro de <FavoritesProvider>");
  return ctx;
}
