import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountShell } from "@/components/accounts/AccountShell";
import { LogoutButton } from "@/components/accounts/LogoutButton";
import { SessionSync } from "@/components/accounts/SessionSync";
import { getAccountIdentity } from "@/lib/accounts/identity";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Mi cuenta",
  robots: { index: false, follow: false },
};
export default async function AccountPage() {
  const identity = await getAccountIdentity(true);
  if (!identity) redirect("/acceder");
  const { data: profile, error } = await identity.client
    .from("profiles")
    .select("*")
    .eq("user_id", identity.user.id)
    .maybeSingle();
  if (error) throw new Error("Account unavailable");
  return (
    <AccountShell title="Mi cuenta">
      <SessionSync />
      <p className="break-words">{identity.user.email}</p>
      {!profile && (
        <p>
          Tu perfil todavía no está activo o tiene una eliminación pendiente.
          Puedes exportar tus datos o completar la eliminación.
        </p>
      )}
      <p>
        Tu cuenta es privada. No has autorizado ninguna contribución al
        observatorio.
      </p>
      <div className="flex flex-col items-start gap-4">
        {profile && (
          <Link href="/mi-carnet" className="underline">
            Ir a Mi carnet
          </Link>
        )}
        <a
          href="/api/account/export"
          download
          className="min-h-11 py-2 underline"
        >
          Descargar mis datos (JSON)
        </a>
        <Link href="/cuenta/eliminar" className="min-h-11 py-2 underline">
          Eliminar mi cuenta
        </Link>
      </div>
      <LogoutButton />
    </AccountShell>
  );
}
