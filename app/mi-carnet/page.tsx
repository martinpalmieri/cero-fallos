import { Tracker } from "@/components/mi-carnet/Tracker";
import { listJourneys, trackerAvailable } from "@/lib/mi-carnet/repository";
import { todayInSpain } from "@/lib/mi-carnet/schema";
import Link from "next/link";
import {
  AccountShell,
  accountButton,
} from "@/components/accounts/AccountShell";
import { getAccountState } from "@/lib/accounts/identity";
import { SessionSync } from "@/components/accounts/SessionSync";
import { Suspense } from "react";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Mi carnet",
  robots: { index: false, follow: false },
};
export default async function MiCarnetPage() {
  const account = await getAccountState(true);
  if (account?.profile && (await trackerAvailable(account.client))) {
    // Suspense: the tracker reads ?vista= on the client (useSearchParams).
    return (
      <Suspense>
        {/* Keyed by account: if another account signs in, nothing of the
            previous one survives in client state. */}
        <Tracker
          key={account.user.id}
          initial={await listJourneys(account.client)}
          today={todayInSpain()}
        />
      </Suspense>
    );
  }
  return (
    <AccountShell title="Tu carnet. Paso a paso.">
      <p>
        Estamos preparando un espacio privado para seguir tu camino al permiso
        B: tus fechas, tus clases y lo que llevas gastado.
      </p>
      {account ? (
        <>
          <SessionSync />
          <div className="rounded-card border border-border bg-surface p-6">
            <h2 className="text-xl font-bold">
              {account.profile ? "Tu cuenta está lista" : "Has iniciado sesión"}
            </h2>
            <p className="mt-3">
              {account.profile
                ? "El seguimiento del carnet todavía no está habilitado. Puedes gestionar tu cuenta y tu privacidad."
                : "Tu perfil todavía no está activo o tiene una eliminación pendiente. Puedes gestionar tu cuenta, exportar tus datos o completar la eliminación."}
            </p>
          </div>
          <Link href="/cuenta" className={accountButton}>
            Gestionar mi cuenta
          </Link>
        </>
      ) : (
        <Link href="/acceder" className={accountButton}>
          Acceder a mi cuenta
        </Link>
      )}
      <p className="text-sm text-muted-foreground">
        Los tests seguirán siendo gratuitos y sin registro. Compartir datos con
        la comunidad será siempre una decisión aparte, opcional y revocable.
      </p>
    </AccountShell>
  );
}
