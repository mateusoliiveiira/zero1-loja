"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatarPreco } from "@/lib/format";
import ProductCard from "@/components/ProductCard";
import { IconeCadeado, IconeCaixa, IconeChevronDireita } from "@/components/icons";
import type { ProductCardData } from "@/types/product";

interface ProdutoDetalhado {
  id: string;
  nome: string;
  slug: string;
  descricao: string;
  preco: number;
  precoPromocional: number | null;
  estoque: number;
  tamanhos: string[];
  cores: string[];
  categoriaNome: string;
  imagens: string[];
}

export default function ProdutoDetalheClient({
  produto,
  relacionados,
}: {
  produto: ProdutoDetalhado;
  relacionados: ProductCardData[];
}) {
  const router = useRouter();
  const { adicionarItem } = useCart();

  const [imagemAtiva, setImagemAtiva] = useState(0);
  const [tamanho, setTamanho] = useState<string | null>(produto.tamanhos.length === 1 ? produto.tamanhos[0] : null);
  const [cor, setCor] = useState<string | null>(produto.cores.length === 1 ? produto.cores[0] : null);
  const [quantidade, setQuantidade] = useState(1);
  const [erroTamanho, setErroTamanho] = useState(false);
  const [erroCor, setErroCor] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  const emPromocao = produto.precoPromocional != null;
  const esgotado = produto.estoque <= 0;
  const precisaTamanho = produto.tamanhos.length > 1;
  const precisaCor = produto.cores.length > 1;

  function validarSelecao(): boolean {
    let valido = true;
    if (precisaTamanho && !tamanho) {
      setErroTamanho(true);
      valido = false;
    }
    if (precisaCor && !cor) {
      setErroCor(true);
      valido = false;
    }
    return valido;
  }

  function adicionar() {
    if (!validarSelecao()) {
      setMensagem("Selecione o tamanho e a cor antes de continuar.");
      setTimeout(() => setMensagem(null), 3000);
      return;
    }
    adicionarItem(
      {
        id: produto.id,
        nome: produto.nome,
        slug: produto.slug,
        imagem: produto.imagens[0] ?? null,
        preco: produto.preco,
        precoPromocional: produto.precoPromocional,
        tamanhos: produto.tamanhos,
        cores: produto.cores,
        estoque: produto.estoque,
      },
      tamanho,
      cor,
      quantidade
    );
    setMensagem(`"${produto.nome}" adicionado ao carrinho!`);
    setTimeout(() => setMensagem(null), 3000);
  }

  function comprarAgora() {
    if (!validarSelecao()) {
      setMensagem("Selecione o tamanho e a cor antes de continuar.");
      setTimeout(() => setMensagem(null), 3000);
      return;
    }
    adicionarItem(
      {
        id: produto.id,
        nome: produto.nome,
        slug: produto.slug,
        imagem: produto.imagens[0] ?? null,
        preco: produto.preco,
        precoPromocional: produto.precoPromocional,
        tamanhos: produto.tamanhos,
        cores: produto.cores,
        estoque: produto.estoque,
      },
      tamanho,
      cor,
      quantidade
    );
    router.push("/carrinho");
  }

  return (
    <div className="container" data-pagina-produto>
      <div className="pagina-header" style={{ paddingTop: 24 }}>
        <div className="breadcrumb">
          <Link href="/">Início</Link>
          <IconeChevronDireita />
          <Link href="/produtos">Produtos</Link>
          <IconeChevronDireita />
          <span>{produto.nome}</span>
        </div>
      </div>

      <div className="produto-detalhe">
        <div>
          <div className="produto-galeria-principal">
            {produto.imagens[imagemAtiva] && <img src={produto.imagens[imagemAtiva]} alt={produto.nome} />}
          </div>
          <div className="produto-galeria-miniaturas">
            {produto.imagens.map((img, i) => (
              <button
                key={img + i}
                type="button"
                className={i === imagemAtiva ? "ativo" : ""}
                onClick={() => setImagemAtiva(i)}
              >
                <img src={img} alt={`${produto.nome} - foto ${i + 1}`} />
              </button>
            ))}
          </div>
        </div>

        <div className="produto-info">
          <span className="produto-info-categoria">{produto.categoriaNome}</span>
          <h1>{produto.nome}</h1>

          <div className="produto-info-precos">
            <span className="preco-atual">{formatarPreco(produto.precoPromocional ?? produto.preco)}</span>
            {emPromocao && (
              <span className="preco-original" style={{ display: "inline" }}>
                {formatarPreco(produto.preco)}
              </span>
            )}
          </div>

          <p className="produto-info-descricao">{produto.descricao}</p>

          {produto.tamanhos.length > 1 && (
            <div className={`produto-selecao-grupo${erroTamanho ? " erro" : ""}`}>
              <label>
                Tamanho <span className="obrigatorio">*</span>
              </label>
              <div className="filtro-tamanhos">
                {produto.tamanhos.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={`chip-opcao${tamanho === t ? " selecionado" : ""}`}
                    onClick={() => {
                      setTamanho(t);
                      setErroTamanho(false);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <span className="aviso-selecao">Selecione um tamanho para continuar.</span>
            </div>
          )}

          {produto.cores.length > 1 && (
            <div className={`produto-selecao-grupo${erroCor ? " erro" : ""}`}>
              <label>
                Cor <span className="obrigatorio">*</span>
              </label>
              <div className="filtro-cores">
                {produto.cores.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`chip-opcao${cor === c ? " selecionado" : ""}`}
                    onClick={() => {
                      setCor(c);
                      setErroCor(false);
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <span className="aviso-selecao">Selecione uma cor para continuar.</span>
            </div>
          )}

          <div className="produto-estoque">
            {esgotado ? (
              <strong style={{ color: "var(--erro)" }}>Esgotado</strong>
            ) : produto.estoque <= 5 ? (
              <>
                Restam apenas <strong>{produto.estoque}</strong> unidades!
              </>
            ) : (
              <>
                <strong>{produto.estoque}</strong> unidades em estoque
              </>
            )}
          </div>

          <div className="produto-selecao-grupo">
            <label>Quantidade</label>
            <div className="seletor-quantidade">
              <button type="button" onClick={() => setQuantidade((q) => Math.max(1, q - 1))} aria-label="Diminuir quantidade">
                −
              </button>
              <span>{quantidade}</span>
              <button
                type="button"
                onClick={() => setQuantidade((q) => Math.min(produto.estoque || 99, q + 1))}
                aria-label="Aumentar quantidade"
              >
                +
              </button>
            </div>
          </div>

          <div className="produto-acoes">
            {esgotado ? (
              <button className="btn btn-primario btn-lg btn-bloco" disabled>
                Produto esgotado
              </button>
            ) : (
              <>
                <button className="btn btn-primario btn-lg btn-bloco" onClick={adicionar}>
                  Adicionar ao carrinho
                </button>
                <button className="btn btn-outline btn-lg btn-bloco" onClick={comprarAgora}>
                  Comprar agora
                </button>
              </>
            )}
          </div>
          {mensagem && <p style={{ color: "var(--dourado-claro)", marginTop: 10 }}>{mensagem}</p>}

          <div className="produto-info-extra">
            <div className="produto-info-extra-item">
              <IconeCadeado />
              Combine o pagamento diretamente com a loja pelo WhatsApp na finalização do pedido.
            </div>
            <div className="produto-info-extra-item">
              <IconeCaixa />
              Retirada na loja após a confirmação do pedido.
            </div>
          </div>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="relacionados">
          <div className="secao-titulo">
            <div>
              <h2>
                Você também pode <span>gostar</span>
              </h2>
            </div>
          </div>
          <div className="produtos-grid">
            {relacionados.map((p) => (
              <ProductCard key={p.id} produto={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
