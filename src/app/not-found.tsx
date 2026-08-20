import Link from "next/link";
import { BotonEnlace } from "@/components/ui";
import { Marca } from "@/components/marca/Logo";

export default function NoEncontrado() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-neutro-50 px-5 text-center">
      <Link href="/" className="mb-10">
        <Marca />
      </Link>

      <p className="font-display text-6xl font-bold text-marca-200">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold sm:text-3xl">
        No encontramos esta pagina
      </h1>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-neutro-600">
        Es posible que el enlace haya cambiado o que el contenido ya no este
        disponible.
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <BotonEnlace href="/" tamano="lg">
          Volver al inicio
        </BotonEnlace>
        <BotonEnlace href="/programas" variante="secundario" tamano="lg">
          Ver programas
        </BotonEnlace>
      </div>
    </div>
  );
}
