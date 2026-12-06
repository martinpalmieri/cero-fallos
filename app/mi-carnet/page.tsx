import { Tracker } from "@/components/mi-carnet/Tracker";
import { listJourneys, trackerAvailable } from "@/lib/mi-carnet/repository";
import { todayInSpain } from "@/lib/mi-carnet/schema";
import Link from "next/link";
import {
  AccountShell,
  accountButton,
} from "@/components/accounts/AccountShell";
import { getActiveAccount } from "@/lib/accounts/identity";
import { SessionSync } from "@/components/accounts/SessionSync";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Mi carnet",
  robots: { index: false, follow: false },
};
export default async function MiCarnetPage() {
  const account = await getActiveAccount(true);
  if (account && (await trackerAvailable(account.client))) {
    return (
      <AccountShell title="Mi carnet">
        <Tracker
          initial={await listJourneys(account.client)}
          today={todayInSpain()}
        />
      </AccountShell>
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
            <h2 className="text-xl font-bold">Tu cuenta está lista</h2>
            <p className="mt-3">
              El seguimiento del carnet llegará en la siguiente etapa. Por ahora
              puedes gestionar tu cuenta y tu privacidad.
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
