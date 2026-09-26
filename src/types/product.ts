/** Formato "leve" de produto usado nos cards (home, catálogo, ofertas, relacionados). */
export interface ProductCardData {
  id: string;
  nome: string;
  slug: string;
  preco: number;
  precoPromocional: number | null;
  estoque: number;
  tamanhos: string[];
  cores: string[];
  imagemPrincipal: string | null;
  categoriaNome: string;
}
