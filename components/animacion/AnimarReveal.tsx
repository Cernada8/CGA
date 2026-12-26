"use client";

import { useRef } from "react";
import { useReveal } from "@/hooks/useReveal";

/** Envoltorio cliente para el asentamiento de una foto al entrar en pantalla (una vez). */
export function AnimarReveal({ children, escala, className = "" }: { children: React.ReactNode; escala?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, { escala });
  return (
    <div ref={ref} className={`mascara-telon ${className}`}>
      {children}
    </div>
  );
}
