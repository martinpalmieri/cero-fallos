import { redirect } from "next/navigation";
import { getAccountIdentity } from "@/lib/accounts/identity";
import { AccountShell } from "@/components/accounts/AccountShell";
import { SignInForm } from "@/components/accounts/SignInForm";
import { accountsConfigured, signupEnabled } from "@/lib/accounts/config";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Acceder",
  robots: { index: false, follow: false },
};
export default async function SignInPage() {
  if (await getAccountIdentity(true)) redirect("/cuenta");
  return (
    <AccountShell title="Tu carnet empieza contigo">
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
