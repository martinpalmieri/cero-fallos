import { buildShareMetadata } from "@/lib/seo/shareMetadata";
import { AccountShell } from "@/components/accounts/AccountShell";
const title = "Privacidad y cookies";

export const metadata = {
  title,
  ...buildShareMetadata({
    title,
    description: "Cómo gestiona Cero Fallos los datos de cuenta, las cookies y las preferencias de analítica.",
    path: "/privacidad",
  }),
  alternates: { canonical: "/privacidad" },
};
export default function PrivacyPage() {
  return (
    <AccountShell title="Privacidad y cookies">
      <p>
        Este aviso cubre Mi carnet y la analítica de la web. Mi carnet: versión
        del 5 de diciembre de 2026; las altas públicas siguen desactivadas
        hasta completar la verificación de privacidad, seguridad y
        recuperación. Analítica y cookies: versión del 10 de diciembre de 2026
        (<a className="underline" href="#analitica">ver abajo</a>).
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
          Si reportas un error en una pregunta, enviamos el reporte a nuestra
          base de datos en Supabase (París, eu-west-3) para revisarlo y
          corregir la pregunta: el identificador de la pregunta, el motivo, el
          comentario opcional que escribas, la página desde la que lo envías
          (sin parámetros) y el identificador del navegador (user agent). Usamos
          tu dirección IP solo de forma temporal para limitar envíos abusivos y
          no la guardamos con el reporte. El reporte no se vincula a tu cuenta.
          No incluyas datos personales en el comentario.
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
          privado en París (eu-west-3); Vercel aloja la web. Resend envía los
          códigos de acceso desde la región de Irlanda (eu-west-1). ImprovMX
          reenvía los mensajes dirigidos al buzón de privacidad. Antes de abrir
          las altas completaremos la revisión de sus contratos y de las
          garantías aplicables a transferencias internacionales. No vendemos
          tus datos.
        </p>
        <p>
          Las cookies de sesión son necesarias para acceder. No enviamos tu
          correo, identificador de cuenta ni códigos a las herramientas de
          analítica. Las páginas de cuenta no envían eventos de analítica ni
          utilizan grabación de sesiones, aunque hayas aceptado la analítica.
          En el resto de la web, PostHog y Vercel solo miden el uso si lo
          aceptas (ver «Analítica y cookies»); esos datos no se vinculan a tu
          cuenta.
        </p>
      </section>
      <section id="analitica" className="scroll-mt-24 space-y-3">
        <h2 className="text-xl font-bold">Analítica y cookies</h2>
        <p>
          Versión del 10 de diciembre de 2026. Todas las funciones de estudio
          (tests, simulacros, temas, repaso de fallos, instalación como app y
          Mi carnet) funcionan igual tanto si aceptas la analítica como si la
          rechazas.
        </p>
        <h3 className="text-lg font-bold">Lo que usamos sin pedirte permiso</h3>
        <p>
          Solo almacenamiento necesario para el servicio que pides: las cookies
          de sesión de Supabase cuando inicias sesión en Mi carnet; en tu
          navegador (almacenamiento local), tu progreso, tus fallos, tus
          reportes de preguntas, tu racha, el estado del aviso de instalación
          de la app y tu elección sobre la analítica. Si tu navegador no
          permite guardar un rechazo de la analítica, lo recordamos con una
          cookie (<code>cero-fallos-analytics-denied</code>, 12 meses) que
          solo indica ese rechazo. Estos datos no salen de
          tu dispositivo salvo los de tu cuenta y los reportes de preguntas que
          envíes, que se guardan como se explica arriba.
        </p>
        <h3 className="text-lg font-bold">Analítica, solo con tu permiso</h3>
        <p>
          Si aceptas, medimos cómo se usa la web para mejorar la experiencia de
          estudio: qué páginas públicas se visitan, de dónde llegan las
          visitas (dominio de origen y etiquetas de campaña), qué modos de
          estudio y temas se usan, cuántas preguntas se responden, resultados
          y si se completan o abandonan los tests, si se comparte un resultado
          o se instala la app, si se empiezan y terminan las herramientas
          públicas de las guías (como la lista de documentos o la calculadora
          de costes), los clics en los enlaces a trámites oficiales (qué guía y
          qué enlace, no la dirección completa), el tipo de dispositivo, el sistema operativo,
          el navegador y su idioma, el tamaño de la pantalla y de la ventana,
          la zona horaria y la versión de la web. No enviamos tu correo, tu cuenta, el texto de tus
          respuestas, textos libres, parámetros de las direcciones ni las
          páginas de Mi carnet y de tu cuenta. Tampoco enviamos los importes
          que escribes en las calculadoras ni qué casillas marcas en las
          listas.
        </p>
        <p>
          Herramientas: PostHog (PostHog Inc., datos almacenados en su nube de
          la UE, en Fráncfort) y Vercel Web Analytics (Vercel Inc.). PostHog
          guarda en tu navegador un identificador aleatorio en una cookie y en
          el almacenamiento del navegador (nombres que empiezan por{" "}
          <code>ph_</code>), con una duración máxima de un año. Ese
          identificador no es anónimo: es seudónimo, porque permite relacionar
          las visitas de un mismo navegador, aunque no lo vinculamos a tu
          nombre, a tu correo ni a tu cuenta. PostHog recibe tu dirección IP al
          enviar los datos; lo tenemos configurado para descartarla y no
          calcular tu ubicación. Vercel Web Analytics no usa cookies; según
          Vercel, identifica las visitas con un resumen (hash) de la petición
          que se descarta a las 24 horas y guarda datos agregados, incluida una
          ubicación aproximada.
        </p>
        <p>
          La base jurídica es tu consentimiento. Guardamos los eventos de
          PostHog hasta 12 meses, el plazo de nuestro plan actual. Vercel
          muestra los datos durante un mes en nuestro plan, aunque indica que
          puede conservarlos más tiempo. Tu elección se recuerda 12 meses y
          volvemos a preguntarte antes si cambiamos este apartado. La revisión
          de los contratos de estos proveedores y de las garantías para
          transferencias internacionales está pendiente.
        </p>
        <h3 className="text-lg font-bold">Cambiar o retirar tu elección</h3>
        <p>
          Usa «Preferencias de analítica», al pie de cada página. Si retiras el
          permiso, dejamos de medir en ese momento, descartamos los datos
          pendientes de envío y borramos de tu navegador las cookies y datos de
          analítica. Lo ya enviado se conserva hasta el plazo indicado. Como no lo
          vinculamos a tu identidad, normalmente no podremos localizarlo, pero
          puedes escribirnos al contacto de privacidad. Si tu navegador envía la señal Global
          Privacy Control o Do Not Track, no usamos analítica aunque antes
          hayas aceptado.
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
          Los plazos publicados para los planes utilizados son 24 horas para los
          registros de API y base de datos de Supabase Free, una hora para los
          registros de ejecución de Vercel Hobby y 30 días para el contenido
          y los registros de correo de Resend Free. La revisión de posibles
          registros exportados está pendiente antes de abrir las altas.
          Estos plazos no significan
          que se borre una copia del correo que conserves en tu buzón.
        </p>
        <p>
          Supabase Free no incluye copias automáticas gestionadas. La puesta en
          marcha de copias cifradas, su plazo de conservación y la prueba de
          recuperación siguen pendientes; no afirmamos que esa protección esté
          activa. El registro permanecerá cerrado hasta resolverlo y actualizar
          este aviso. Las copias que se habiliten deberán caducar según su
          política y respetar las solicitudes de eliminación al restaurarse.
        </p>
        <p>
          La limpieza de cuentas no verificadas y la revisión de eliminaciones
          pendientes están preparadas, pero aún no activadas en producción.
          Antes de abrir las altas verificaremos también la conservación del
          correo de privacidad y de los registros de reenvío de ImprovMX.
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
