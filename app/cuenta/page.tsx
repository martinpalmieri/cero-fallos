import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountShell } from "@/components/accounts/AccountShell";
import {
  SettingsLink,
  SettingsSection,
} from "@/components/accounts/AccountSettings";
import { LogoutButton } from "@/components/accounts/LogoutButton";
import { SessionSync } from "@/components/accounts/SessionSync";
import { Icon } from "@/components/mi-carnet/icons";
import { getAccountState } from "@/lib/accounts/identity";
import { buttonClass } from "@/lib/ui/buttonClasses";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Mi cuenta",
  robots: { index: false, follow: false },
};
export default async function AccountPage() {
  const account = await getAccountState(true);
  if (!account) redirect("/acceder");
  const { profile, user } = account;
  return (
    <AccountShell title="Mi cuenta">
      <SessionSync />
      <section
        aria-label="Tu cuenta"
        className="rounded-card border border-border bg-surface p-5 sm:p-6"
      >
        <div className="flex items-center gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-soft">
            <Icon name="user" className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">
              Has iniciado sesión como
            </p>
            <p className="break-words font-semibold">{user.email}</p>
          </div>
        </div>
        {profile ? (
          <>
            <p className="mt-4 text-muted-foreground">
              Tu cuenta es privada: solo tú ves tu carnet y tus datos.
            </p>
            <Link
              href="/mi-carnet"
              className={`${buttonClass({ size: "lg", fullWidth: true })} mt-5 sm:w-auto`}
            >
              Ir a Mi carnet
              <Icon name="right" className="h-4 w-4" />
            </Link>
          </>
        ) : (
          <p className="mt-4 rounded-control bg-muted px-4 py-3">
            Tu perfil todavía no está activo o tiene una eliminación pendiente.
            Puedes descargar tus datos o completar la eliminación.
          </p>
        )}
      </section>

      <SettingsSection title="Privacidad y datos">
        <SettingsLink
          icon="download"
          href="/api/account/export"
          download
          label="Descargar mis datos"
          detail="Una copia de tu cuenta y de todo tu carnet en un archivo."
        />
        <SettingsLink
          icon="lock"
          href="/privacidad"
          label="Aviso de privacidad"
          detail="Qué datos guardamos y para qué los usamos."
        />
      </SettingsSection>

      <SettingsSection title="Sesión">
        <div className="space-y-3 p-4 sm:p-5">
          <p className="text-sm text-muted-foreground">
            Cierra la sesión solo en este navegador o, si has entrado en un
            dispositivo que no es tuyo, en todos a la vez.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <LogoutButton
              scope="local"
              className={buttonClass({ variant: "secondary", fullWidth: true })}
            />
            <LogoutButton
              scope="global"
              className={buttonClass({ variant: "ghost", fullWidth: true })}
            />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection title="Eliminar cuenta">
        <SettingsLink
          icon="trash"
          href="/cuenta/eliminar"
          label="Eliminar mi cuenta"
          detail="Borra tu cuenta y tu carnet. Te pediremos un código para confirmarlo."
          tone="danger"
        />
      </SettingsSection>
    </AccountShell>
  );
}
