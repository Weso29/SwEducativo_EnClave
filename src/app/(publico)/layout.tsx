import { MarcoPublico } from "@/components/layout/Marcos";
import { obtenerUsuario } from "@/lib/auth/session";

export default async function LayoutPublico({
  children,
}: {
  children: React.ReactNode;
}) {
  const usuario = await obtenerUsuario();
  return <MarcoPublico usuario={usuario}>{children}</MarcoPublico>;
}
