import { redirect } from "next/navigation";
import { getAccountState } from "@/lib/accounts/identity";
import { AccountShell } from "@/components/accounts/AccountShell";
import { SignInForm } from "@/components/accounts/SignInForm";
import { AuthLinkCleanup } from "@/components/accounts/AuthLinkCleanup";
import { accountsConfigured, signupEnabled } from "@/lib/accounts/config";
import { authLinkNotice } from "@/lib/accounts/authLink";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Acceder",
  robots: { index: false, follow: false },
};
export default async function SignInPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
} = {}) {
  const account = await getAccountState(true);
  if (account) redirect(account.profile ? "/cuenta" : "/acceder/activar");
  const notice = authLinkNotice((await searchParams)?.enlace);
  return (
    <AccountShell title="Tu carnet empieza contigo">
      <AuthLinkCleanup />
      {notice && (
        <div
          role="status"
          className="rounded-card border border-border bg-surface p-4"
        >
          <p className="font-semibold">{notice.title}</p>
          <p className="mt-2">{notice.body}</p>
        </div>
      )}
      {accountsConfigured() ? (
        <SignInForm signup={signupEnabled()} />
      ) : (
        <p>
          Estamos preparando las cuentas de Mi carnet. Los tests siguen
          disponibles sin registro.
        </p>
      )}
    </AccountShell>
  );
}
