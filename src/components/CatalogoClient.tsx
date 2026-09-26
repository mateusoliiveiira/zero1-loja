"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { formatarPreco } from "@/lib/format";
import { IconeFiltros } from "@/components/icons";
import type { ProductCardData } from "@/types/product";
import type { ProductFilterMetadata } from "@/lib/repositories/products";

interface Categoria {
  nome: string;
  slug: string;
}

interface FiltrosIniciais {
  categoria?: string;
  busca?: string;
  tamanho?: string;
  cor?: string;
  marca?: string;
  precoMax?: string;
  ordenar: string;
  disponivel: boolean;
}

export default function CatalogoClient({
  categorias,
  filtroMeta,
  produtosIniciais,
  totalInicial,
  filtrosIniciais,
}: {
  categorias: Categoria[];
  filtroMeta: ProductFilterMetadata;
  produtosIniciais: ProductCardData[];
  totalInicial: number;
  filtrosIniciais: FiltrosIniciais;
}) {
  const router = useRouter();
  const precoTeto = Math.max(10, Math.ceil((filtroMeta.precoMaximo || 100) / 10) * 10);

  const [busca, setBusca] = useState(filtrosIniciais.busca || "");
  const [categoria, setCategoria] = useState(filtrosIniciais.categoria || "");
  const [tamanho, setTamanho] = useState(filtrosIniciais.tamanho || "");
  const [cor, setCor] = useState(filtrosIniciais.cor || "");
  const [marca, setMarca] = useState(filtrosIniciais.marca || "");
  const [precoMax, setPrecoMax] = useState<number>(
    filtrosIniciais.precoMax ? Number(filtrosIniciais.precoMax) : precoTeto
  );
  const [disponivel, setDisponivel] = useState(filtrosIniciais.disponivel);
  const [ordenar, setOrdenar] = useState(filtrosIniciais.ordenar);

  const [produtos, setProdutos] = useState(produtosIniciais);
  const [total, setTotal] = useState(totalInicial);
  const [carregando, setCarregando] = useState(false);
  const [drawerAberto, setDrawerAberto] = useState(false);

  const primeiraRenderizacao = useRef(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const buscarProdutos = useCallback(() => {
    setCarregando(true);
    const params = new URLSearchParams();
    if (busca) params.set("busca", busca);
    if (categoria) params.set("categoria", categoria);
    if (tamanho) params.set("tamanho", tamanho);
    if (cor) params.set("cor", cor);
    if (marca) params.set("marca", marca);
    if (precoMax && precoMax < precoTeto) params.set("precoMax", String(precoMax));
    if (ordenar !== "recentes") params.set("ordenar", ordenar);
    if (disponivel) params.set("disponivel", "1");

    fetch(`/api/produtos?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setProdutos(data.produtos);
        setTotal(data.total);
      })
      .catch(() => {
        setProdutos([]);
        setTotal(0);
      })
      .finally(() => setCarregando(false));

    const query = params.toString();
    router.replace(query ? `/produtos?${query}` : "/produtos", { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busca, categoria, tamanho, cor, marca, precoMax, ordenar, disponivel]);

  useEffect(() => {
    if (primeiraRenderizacao.current) {
      primeiraRenderizacao.current = false;
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(buscarProdutos, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busca, categoria, tamanho, cor, marca, precoMax, ordenar, disponivel]);

  function limparFiltros() {
    setBusca("");
    setCategoria("");
    setTamanho("");
    setCor("");
    setMarca("");
    setPrecoMax(precoTeto);
    setDisponivel(false);
    setOrdenar("recentes");
  }

  const categoriasVirtuais = useMemo(
    () => [...categorias],
    [categorias]
  );

  return (
    <>
      <div className="pagina-header">
        <div className="container">
          <div className="breadcrumb">
            <a href="/">Início</a>
            <span>›</span>
            <span>Produtos</span>
          </div>
          <h1>Todos os produtos</h1>
        </div>
      </div>

      <div className="container">
        <div className="catalogo-layout">
          <div className={`filtros-drawer-fundo${drawerAberto ? " aberto" : ""}`}>
            <aside className="filtros-painel">
              <div className="filtros-drawer-topo">
                <h2>Filtrar produtos</h2>
                <button aria-label="Fechar filtros" onClick={() => setDrawerAberto(false)}>
                  ×
                </button>
              </div>

              <div className="filtro-grupo">
                <h3>Categoria</h3>
                <div className="filtro-opcoes">
                  {categoriasVirtuais.map((cat) => (
                    <label className="filtro-checkbox" key={cat.slug}>
                      <input
                        type="checkbox"
                        checked={categoria === cat.slug}
                        onChange={() => setCategoria(categoria === cat.slug ? "" : cat.slug)}
                      />
                      {cat.nome}
                    </label>
                  ))}
                </div>
              </div>

              <div className="filtro-grupo">
                <h3>Tamanho</h3>
                <div className="filtro-tamanhos">
                  {filtroMeta.tamanhos.map((t) => (
                    <button
                      type="button"
                      key={t}
                      className={`chip-opcao${tamanho === t ? " selecionado" : ""}`}
                      onClick={() => setTamanho(tamanho === t ? "" : t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="filtro-grupo">
                <h3>Cor</h3>
                <div className="filtro-cores">
                  {filtroMeta.cores.map((c) => (
                    <button
                      type="button"
                      key={c}
                      className={`chip-opcao${cor === c ? " selecionado" : ""}`}
                      onClick={() => setCor(cor === c ? "" : c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {filtroMeta.marcas.length > 1 && (
                <div className="filtro-grupo">
                  <h3>Marca</h3>
                  <div className="filtro-opcoes">
                    {filtroMeta.marcas.map((m) => (
                      <label className="filtro-checkbox" key={m}>
                        <input
                          type="checkbox"
                          checked={marca === m}
                          onChange={() => setMarca(marca === m ? "" : m)}
                        />
                        {m}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="filtro-grupo">
                <h3>Disponibilidade</h3>
                <div className="filtro-opcoes">
                  <label className="filtro-checkbox">
                    <input type="checkbox" checked={disponivel} onChange={(e) => setDisponivel(e.target.checked)} />
                    Somente em estoque
                  </label>
                </div>
              </div>

              <div className="filtro-grupo filtro-preco">
                <h3>Preço máximo</h3>
                <div className="filtro-preco-valores">
                  <span>Até</span>
                  <strong>{formatarPreco(precoMax)}</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={precoTeto}
                  step={10}
                  value={precoMax}
                  onChange={(e) => setPrecoMax(Number(e.target.value))}
                />
              </div>

              <div className="filtros-rodape">
                <button type="button" className="btn btn-secundario" onClick={limparFiltros}>
                  Limpar filtros
                </button>
                <button type="button" className="btn btn-primario" onClick={() => setDrawerAberto(false)}>
                  Ver resultados
                </button>
              </div>
            </aside>
          </div>

          <div>
            <div className="header-busca" style={{ display: "flex", width: "100%", maxWidth: "none", marginBottom: 16 }}>
              <input
                type="search"
                placeholder="Buscar pelo nome do produto..."
                aria-label="Buscar produtos"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                style={{ width: "100%" }}
              />
            </div>

            <div className="catalogo-topo">
              <span className="catalogo-resultados">
                {carregando ? "Carregando resultados..." : `${total} produto${total === 1 ? "" : "s"}`}
              </span>
              <div className="catalogo-controles">
                <button type="button" className="btn btn-secundario btn-filtros-mobile" onClick={() => setDrawerAberto(true)}>
                  <IconeFiltros /> Filtros
                </button>
                <select
                  className="select-ordenar"
                  aria-label="Ordenar produtos"
                  value={ordenar}
                  onChange={(e) => setOrdenar(e.target.value)}
                >
                  <option value="recentes">Mais recentes</option>
                  <option value="menor-preco">Menor preço</option>
                  <option value="maior-preco">Maior preço</option>
                  <option value="nome">Nome (A-Z)</option>
                  <option value="ofertas">Ofertas primeiro</option>
                </select>
              </div>
            </div>

            {carregando ? (
              <div className="grid-vazio">
                <strong>Carregando resultados...</strong>
              </div>
            ) : produtos.length === 0 ? (
              <div className="grid-vazio">
                <strong>Nenhum produto encontrado</strong>
                <p>Tente ajustar os filtros ou pesquisar por outro termo.</p>
              </div>
            ) : (
              <div className="produtos-grid">
                {produtos.map((p) => (
                  <ProductCard key={p.id} produto={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
