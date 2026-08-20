import { MarcoApp } from "@/components/layout/Marcos";
import { requerirUsuario } from "@/lib/auth/session";

export default async function LayoutApp({
  children,
}: {
  children: React.ReactNode;
}) {
  const usuario = await requerirUsuario();
  return <MarcoApp usuario={usuario}>{children}</MarcoApp>;
}
