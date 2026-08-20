import { requerirAdmin } from "@/lib/auth/session";
import { NavegacionAdmin } from "@/components/admin/NavegacionAdmin";

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  await requerirAdmin();
  return (
    <div>
      <NavegacionAdmin />
      {children}
    </div>
  );
}
