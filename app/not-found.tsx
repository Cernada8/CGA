import type { Metadata } from "next";
import { PaginaError } from "@/components/ui/PaginaError";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NoEncontrado() {
  return <PaginaError codigo="404" titulo="No hay nada" texto="Esta página no existe o ya no está. Levántate y sigue por otro lado." />;
}
