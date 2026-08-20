"use client";

import { Boton } from "@/components/ui";
import { IconoDescarga } from "@/components/ui/Iconos";

export function BotonImprimir() {
  return (
    <Boton onClick={() => window.print()}>
      <IconoDescarga className="size-[18px]" />
      Imprimir o guardar PDF
    </Boton>
  );
}
