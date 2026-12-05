import { TrailerCalculator } from "@/components/permiso-b/TrailerCalculator";
import { EXAMPLES } from "@/lib/permiso-b/content";

const termClass =
  "font-bold text-foreground underline decoration-primary decoration-2 underline-offset-4";

export function TrailerEligibilitySection() {
  return (
    <div className="flex flex-col gap-6">
      <p>
        El remolque es donde más se mezclan dos cosas distintas:{" "}
        <strong>lo que permite el permiso</strong> y{" "}
        <strong>lo que permite el coche</strong>. Para el permiso solo cuentan
        tres cifras: la MMA del remolque, la MMA del conjunto (coche +
        remolque) y si llevas el código 96 o el B+E.
      </p>

      <dl className="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-3 sm:gap-5">
        <div>
          <dt className={termClass}>MMA</dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Masa máxima autorizada. El peso máximo con el que el vehículo puede
            circular, según su ficha técnica. No es lo que pesa hoy.
          </dd>
        </div>
        <div>
          <dt className={termClass}>MMA del conjunto</dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
            La suma de la MMA del coche y la del remolque. Es la cifra que
            decide entre el B, el código 96 y el B+E.
          </dd>
        </div>
        <div>
          <dt className={termClass}>MMR</dt>
          <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
            Masa máxima remolcable. Lo que el coche puede arrastrar según su
            homologación. Puede ser mucho menor que el límite del permiso.
          </dd>
        </div>
      </dl>

      <div className="flex flex-col gap-3">
        <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
          Los umbrales, en orden
        </h3>
        <ol className="flex flex-col gap-3 pl-5 [list-style:decimal]">
          <li className="pl-1">
            <strong>Hasta 750 kg de remolque:</strong> basta el permiso B, sin
            pruebas ni anotaciones.
          </li>
          <li className="pl-1">
            <strong>Remolque de más de 750 kg con conjunto de hasta 3.500 kg:</strong>{" "}
            también basta el B. Es poco habitual, porque el coche se come casi
            todo el margen.
          </li>
          <li className="pl-1">
            <strong>Conjunto de 3.501 a 4.250 kg:</strong> necesitas el código
            96, que se anota en el permiso tras superar una prueba de maniobras
            o una formación equivalente.
          </li>
          <li className="pl-1">
            <strong>Más de 4.250 kg, con remolque de hasta 3.500 kg:</strong> el
            B+E cubre ese conjunto sin techo de 4.250 kg.
          </li>
          <li className="pl-1">
            <strong>Remolque de más de 3.500 kg:</strong> C1+E mientras la MMA
            del conjunto no pase de 12.000 kg. Por encima de esos 12.000 kg el
            conjunto queda fuera de lo que puede resolverse con un permiso B:
            verifícalo con tu autoescuela o con la Jefatura de Tráfico.
          </li>
        </ol>
      </div>

      <TrailerCalculator />

      <div className="flex flex-col gap-3">
        <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
          Ejemplos con números
        </h3>
        <div className="overflow-hidden rounded-card border border-border bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Ejemplos de conjuntos y la autorización que necesitan
            </caption>
            <thead>
              <tr className="border-b border-border bg-muted/40 text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
                <th scope="col" className="px-4 py-2.5">
                  Coche
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Remolque
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Conjunto
                </th>
                <th scope="col" className="px-4 py-2.5">
                  Necesitas
                </th>
              </tr>
            </thead>
            <tbody>
              {EXAMPLES.map((example) => (
                <tr
                  key={`${example.carMma}-${example.trailerMma}`}
                  className="border-b border-border last:border-b-0"
                >
                  <td className="px-4 py-3 tabular-nums text-foreground">
                    {example.carMma}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-foreground">
                    {example.trailerMma}
                  </td>
                  <td className="px-4 py-3 tabular-nums text-muted-foreground">
                    {example.combinationMma}
                  </td>
                  <td className="px-4 py-3">
                    <span className="block font-bold text-foreground">
                      {example.result}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {example.detail}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
          Lo que el permiso no resuelve
        </h3>
        <p>
          El permiso solo responde a «¿quién puede conducirlo?». Que el conjunto
          sea además legal depende de la homologación del vehículo tractor: la
          masa máxima remolcable y las masas por eje figuran en su ficha técnica
          y en el anexo IX del Reglamento General de Vehículos (Real Decreto
          2822/1998).
        </p>
        <ul className="flex flex-col gap-2 pl-5 [list-style:disc]">
          <li>
            <strong>El enganche.</strong> Tiene que estar instalado y
            legalizado, con la reforma anotada en la tarjeta ITV.
          </li>
          <li>
            <strong>Matrícula y seguro.</strong> Un remolque de más de 750 kg
            lleva matrícula propia (roja) y seguro independiente. Por debajo de
            esa masa basta con la matrícula del coche.
          </li>
          <li>
            <strong>Velocidad.</strong> Con caravana, el límite es de 90 km/h en
            autopistas y autovías y 80 km/h en carreteras convencionales.
          </li>
          <li>
            <strong>Pasajeros.</strong> Nadie puede viajar dentro de la caravana
            o del remolque mientras se circula.
          </li>
        </ul>
      </div>
    </div>
  );
}
