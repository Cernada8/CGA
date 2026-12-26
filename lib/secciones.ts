/** Secciones de la portada, en su orden. Las usan la cabecera, el menú del móvil y el pie. */
export const SECCIONES = [
  { id: "lo-nuevo", nombre: "Lo nuevo" },
  { id: "como-conseguirlo", nombre: "Cómo conseguirlo" },
  { id: "colaboraciones", nombre: "Colaboraciones" },
  { id: "embajadores", nombre: "Embajadores" },
  { id: "historia", nombre: "De dónde venimos" },
  { id: "ya-no-hay", nombre: "Ya no hay" },
] as const;

/** Fuera de la portada, «Colaboraciones» va directa a su página: academias y marcas no tienen que pasar la puerta */
export const destinoSeccion = (id: string, ruta: string) => (id === "colaboraciones" && ruta !== "/" ? "/colaboraciones" : `/#${id}`);
