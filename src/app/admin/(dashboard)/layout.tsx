import { redirect } from "next/navigation";
import { createAdminServerClient } from "@/lib/supabase";
import { AdminNav } from "./AdminNav";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createAdminServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");

  return (
    <div className="admin-layout">
      <AdminNav email={user.email ?? ""} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
