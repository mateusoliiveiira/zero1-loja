import type { Metadata } from "next";
import CarrinhoClient from "@/components/CarrinhoClient";

export const metadata: Metadata = {
  title: "Carrinho",
  description: "Seu carrinho de compras ZERO1.",
};

export default function CarrinhoPage() {
  return <CarrinhoClient />;
}
