import { MarcaTexto } from "@/components/ui/Logo";
import { EMAIL_CONTACTO, INSTAGRAM_URL, INSTAGRAM_USUARIO } from "@/lib/marca";
import { SECCIONES } from "@/lib/secciones";

export function Pie({ bordeSuperior = true, tema }: { bordeSuperior?: boolean; tema?: React.CSSProperties }) {
  return (
    <footer style={tema} className={`${bordeSuperior ? "border-t border-gris-oscuro" : ""}`}>
      <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-8 px-4 py-14 sm:px-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex items-start gap-5">
          <MarcaTexto variante="vertical" ancho={64} className="text-blanco" />
          <p className="font-sello text-2xl leading-tight">
            Siempre humildes,
            <br />
            nunca sumisos.
          </p>
        </div>
        <nav aria-label="Toda la web">
          <ul className="pie-enlaces grid grid-cols-2 gap-x-6">
            {SECCIONES.map((s) => (
              <li key={s.id}>
                {/* Colaboraciones, siempre a su página: es la entrada de academias y marcas */}
                <a href={s.id === "colaboraciones" ? "/colaboraciones" : `/#${s.id}`}>{s.nombre}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <ul className="pie-enlaces">
            <li>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
                @{INSTAGRAM_USUARIO}
                <span className="sr-only"> en Instagram (se abre en una pestaña nueva)</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${EMAIL_CONTACTO}`}>{EMAIL_CONTACTO}</a>
            </li>
          </ul>
          <p className="mt-4 text-sm text-gris">Ropa fabricada con Patch4Gi.</p>
          <p className="mt-1 text-sm text-gris">© {new Date().getFullYear()} CGA Training Hard</p>
        </div>
      </div>
    </footer>
  );
}
