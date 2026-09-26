import type { Metadata } from "next";
import FavoritosClient from "@/components/FavoritosClient";

export const metadata: Metadata = {
  title: "Favoritos",
  description: "Seus produtos favoritos na ZERO1.",
};

export default function FavoritosPage() {
  return <FavoritosClient />;
}
