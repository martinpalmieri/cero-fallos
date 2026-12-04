import { AccountShell } from "@/components/accounts/AccountShell";
export const metadata = {
  title: "Privacidad de Mi carnet",
  alternates: { canonical: "/privacidad" },
};
export default function PrivacyPage() {
  return (
    <AccountShell title="Privacidad de Mi carnet">
      <p>
        Versión: 4 de diciembre de 2026. Las altas públicas están desactivadas
        hasta verificar el buzón de privacidad y los correos de acceso.
      </p>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Responsable y contacto</h2>
        <p>
          Martín Andrés Palmieri (Cero Fallos) es el responsable del
          tratamiento. Contacto:{" "}
          <a className="underline" href="mailto:privacidad@cerofallos.es">
            privacidad@cerofallos.es
          </a>
          .
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Qué usamos y para qué</h2>
        <p>
          Usamos tu correo para crear y gestionar la cuenta y enviarte códigos
          de acceso. Guardamos un identificador de cuenta, las fechas de
          creación y de declaración de edad, y la versión y fecha de lectura del
          aviso. La base jurídica es la prestación del servicio de cuenta que
          solicitas. La protección frente a abusos responde al interés legítimo
          de mantener el servicio seguro.
        </p>
        <p>
          Si utilizas el seguimiento privado, guardamos los datos que
          introduces: lugar, autoescuelas, fechas, esperas, clases, exámenes,
          gastos y estimaciones. Los usamos para mostrarte tu recorrido y
          calcular tus totales. No se publican ni se comparten con otros
          alumnos. Puedes corregirlos, exportarlos y eliminarlos con tu cuenta.
        </p>
        <p>
          Las cuentas son para personas de 16 años o más. Pedimos una
          declaración, sin fecha de nacimiento ni documentos de identidad.
          Puedes usar los tests y el contenido educativo sin cuenta.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Privacidad y proveedores</h2>
        <p>
          Supabase gestiona la autenticación y almacena el perfil y el recorrido
          privado; Vercel aloja la web. Antes de abrir las altas verificaremos
          sus condiciones, la región de alojamiento, el proveedor de correo y
          las garantías aplicables a transferencias internacionales. No vendemos
          tus datos.
        </p>
        <p>
          Las cookies de sesión son necesarias para acceder. No enviamos tu
          correo, identificador de cuenta ni códigos a las herramientas de
          analítica. Las páginas de cuenta no envían eventos de analítica ni
          utilizan grabación de sesiones. El resto de la web utiliza PostHog y
          Vercel para medir su uso; sus datos no se vinculan a tu cuenta.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Conservación y eliminación</h2>
        <p>
          Conservamos la cuenta mientras la mantengas. Puedes descargar tus
          datos o eliminarla desde Mi cuenta. Al eliminarla se retiran el
          usuario de autenticación, su perfil y todos sus recorridos privados.
          Si hay un fallo, bloqueamos el acceso al perfil y permitimos
          reintentar la eliminación.
        </p>
        <p>
          Las copias de seguridad se eliminan mediante su ciclo de rotación, no
          de forma instantánea. Antes de abrir el registro publicaremos los
          plazos definitivos de registros técnicos y copias de seguridad, una
          vez comprobados con los proveedores.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Tus derechos</h2>
        <p>
          Puedes solicitar acceso, rectificación, supresión, limitación,
          oposición y portabilidad escribiendo al contacto anterior.
          Verificaremos tu identidad de forma proporcionada. También puedes
          presentar una reclamación ante la Agencia Española de Protección de
          Datos.
        </p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Contribuciones a la comunidad</h2>
        <p>
          Crear una cuenta no autoriza compartir tu información. Si incorporamos
          contribuciones al observatorio, te pediremos una autorización
          separada, opcional y revocable. Esta función todavía no está
          disponible.
        </p>
      </section>
    </AccountShell>
  );
}
