import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountShell } from "@/components/accounts/AccountShell";
import { ActivationForm } from "@/components/accounts/ActivationForm";
import { LogoutButton } from "@/components/accounts/LogoutButton";
import { getAccountState } from "@/lib/accounts/identity";
import { getEnrollmentStatus } from "@/lib/accounts/enrollment";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Activar Mi carnet",
  robots: { index: false, follow: false },
};

async function hasPendingDeletion(userId: string): Promise<boolean> {
  const admin = getSupabaseAdmin();
  if (!admin) throw new Error("Account unavailable");
  const { data, error } = await admin
    .from("profiles")
    .select("deletion_requested_at")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new Error("Account unavailable");
  return Boolean(data);
}

/** A verified identity without an active profile: activate, or explain why not. */
export default async function ActivatePage() {
  const account = await getAccountState(true);
  if (!account) redirect("/acceder");
  if (account.profile) redirect("/mi-carnet");
  // Active rows were excluded above, so any row here is a pending deletion.
  if (await hasPendingDeletion(account.user.id)) redirect("/cuenta");
  const status = await getEnrollmentStatus(account.user.id);
  return (
    <AccountShell
      title={
        status === "approved"
          ? "Activa tu acceso a Mi carnet"
          : "Tu acceso a Mi carnet está pendiente"
      }
    >
      <p>
        Has verificado{" "}
        <span className="break-words font-semibold">{account.user.email}</span>.
      </p>
      {status === "approved" ? (
        <ActivationForm />
      ) : (
        <>
          <p>
            {status === "expired"
              ? "La invitación a la beta privada para este correo ha caducado. Pide a la persona que te invitó que la renueve y vuelve a esta página."
              : "Este correo todavía no está en la lista de la beta privada de Mi carnet. Si te han invitado, comprueba que has entrado con el mismo correo en el que recibiste la invitación, o pide a quien te invitó que lo revise."}
          </p>
          <p>
            Mientras tanto puedes seguir practicando sin cuenta. Si no quieres
            continuar, puedes{" "}
            <Link href="/cuenta" className="underline">
              descargar o eliminar tus datos
            </Link>
            .
          </p>
          <LogoutButton />
        </>
      )}
    </AccountShell>
  );
}
