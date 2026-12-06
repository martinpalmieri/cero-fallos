import Link from "next/link";
import { AccountShell } from "@/components/accounts/AccountShell";
import { DeleteForm } from "@/components/accounts/DeleteForm";
import { getAccountIdentity } from "@/lib/accounts/identity";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Eliminar cuenta",
  robots: { index: false, follow: false },
};
export default async function DeletePage() {
  const identity = await getAccountIdentity(true);
  return (
    <AccountShell title="Eliminar tu cuenta">
      <p>
        Puedes solicitar la eliminación de tu cuenta de Cero Fallos aquí. Debes
        acceder y confirmar con un código enviado a tu correo para protegerte
        frente a solicitudes de otras personas.
      </p>
      <p>
        Se eliminarán tu cuenta y los datos de tu perfil. Esta acción no se
        puede deshacer. Los datos de práctica guardados solo en tu navegador no
        se borran con la cuenta.
      </p>
      <p>
        Las copias de seguridad pueden conservar datos temporalmente hasta su
        rotación. No se utilizan para prestar el servicio después de la
        eliminación.
      </p>
      {identity ? (
        <DeleteForm />
      ) : (
        <Link href="/acceder" className="underline">
          Acceder para eliminar mi cuenta
        </Link>
      )}
      <p className="text-sm">
        Para ejercer tus derechos también puedes contactar con{" "}
        <a className="underline" href="mailto:privacidad@cerofallos.es">
          privacidad@cerofallos.es
        </a>
        . Las altas públicas seguirán cerradas hasta verificar este buzón.
      </p>
    </AccountShell>
  );
}
