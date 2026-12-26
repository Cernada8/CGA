import { Cinta } from "@/components/ui/Cinta";
import { AnimarReveal } from "@/components/animacion/AnimarReveal";
import { VideoHistoria } from "./VideoHistoria";

// El texto largo («Un chico. Un tatami.») sigue retirado a petición del cliente: aquí solo va el vídeo.
export function Historia() {
  return (
    <section aria-labelledby="historia" className="border-t border-gris-oscuro">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-28">
        <Cinta id="historia">De dónde venimos</Cinta>
        <div className="mt-12">
          <AnimarReveal escala={1.05}>
            <VideoHistoria />
          </AnimarReveal>
        </div>
      </div>
    </section>
  );
}
