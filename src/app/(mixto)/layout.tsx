import { MarcoApp, MarcoPublico } from "@/components/layout/Marcos";
import { obtenerUsuario } from "@/lib/auth/session";

/**
 * Marco adaptativo para las secciones que existen en una sola URL y sirven
 * tanto al visitante como al usuario autenticado: Observatorio, Ruta al Cargo
 * y Justic-IA.
 */
export default async function LayoutMixto({
  children,
}: {
  children: React.ReactNode;
}) {
  const usuario = await obtenerUsuario();

  if (usuario) {
    return <MarcoApp usuario={usuario}>{children}</MarcoApp>;
  }

  // El marco publico no acolcha su contenido, asi que se replica aqui la caja
  // que MarcoApp ya aporta. De ese modo la pagina se escribe una sola vez.
  return (
    <MarcoPublico usuario={null}>
      <div className="contenedor py-8 sm:py-10">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </div>
    </MarcoPublico>
  );
}
