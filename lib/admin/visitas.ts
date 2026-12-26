import "server-only";
import type { Evento } from "@/lib/medir";
import { clienteAdmin } from "@/lib/supabase/admin";

export type Cuenta = { clave: string; total: number };
export type Resumen = {
  dias: number;
  visitas: number;
  visitantes: number;
  hoy: number;
  visitantes_hoy: number;
  por_dia: { dia: string; visitas: number; visitantes: number }[];
  paginas: Cuenta[];
  paises: Cuenta[];
  dispositivos: Cuenta[];
  origenes: Cuenta[];
};

/** Lo que importa: gente que va a Instagram, escribe o pasa la puerta. Personas distintas por día. */
export type Objetivo = {
  /** Primer evento guardado (null: aún no hay ninguno) */
  desde: string | null;
  eventos: Partial<Record<Evento, number>>;
  contactan: number;
  lugares: Cuenta[];
};

export const RANGOS = [7, 30, 90] as const;

/** Resumen ya agregado en Supabase (función resumen_visitas; RLS: solo admins con doble factor) */
export async function leerResumen(dias: number): Promise<Resumen | null> {
  const supabase = await clienteAdmin();
  const { data, error } = await supabase.rpc("resumen_visitas", { p_dias: dias });
  if (error || !data) return null;
  return data as Resumen;
}

/** null si la migración «eventos» no está aplicada: el panel simplemente no enseña ese bloque */
export async function leerObjetivo(dias: number): Promise<Objetivo | null> {
  const { data, error } = await (await clienteAdmin()).rpc("resumen_objetivo", { p_dias: dias });
  return error || !data ? null : (data as Objetivo);
}
