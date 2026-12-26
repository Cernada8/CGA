import { Estadisticas } from "@/components/admin/Estadisticas";
import { Marco } from "@/components/admin/Marco";
import { Aviso } from "@/components/admin/ui";
import { requerirAdmin } from "@/lib/admin/sesion";
import { leerObjetivo, leerResumen, RANGOS } from "@/lib/admin/visitas";

export const metadata = { title: "Visitas" };

export default async function PaginaEstadisticas({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  await requerirAdmin();
  const pedido = Number((await searchParams).dias);
  const dias = (RANGOS as readonly number[]).includes(pedido) ? pedido : 30;
  const [resumen, objetivo] = await Promise.all([leerResumen(dias), leerObjetivo(dias)]);
  return (
    <Marco titulo="Visitas a la web">
      {resumen ? (
        <Estadisticas resumen={resumen} objetivo={objetivo} rangos={RANGOS} />
      ) : (
        <Aviso ok={false}>No se han podido leer las visitas. Inténtalo de nuevo en un momento.</Aviso>
      )}
    </Marco>
  );
}
