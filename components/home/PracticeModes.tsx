import { PendingMistakesBadge } from "@/components/home/PendingMistakesBadge";
import { PracticeModeCard } from "@/components/ui/PracticeModeCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { ModeIcon } from "@/lib/ui/icons";
import { pageContainerClass } from "@/lib/ui/layout";

export function PracticeModes() {
  return (
    <section aria-labelledby="modos-heading" className="py-10 sm:py-14">
      <div className={pageContainerClass}>
        <SectionHeader
          id="modos-heading"
          eyebrow="Cómo practicar"
          title="Elige cómo quieres practicar"
          description="Mide tu nivel con un examen completo, avanza con preguntas sueltas o corrige lo que ya has fallado."
        />
        <ul
          className={`mt-8 grid gap-4 md:grid-cols-3 ${JUGAR_PUBLIC_LINKS ? "lg:grid-cols-4" : ""}`}
        >
          <li>
            <PracticeModeCard
              featured
              href="/test"
              track={{ kind: "study_mode", studyMode: "exam", entryPoint: "home" }}
              icon={<ModeIcon mode="exam" className="h-6 w-6" />}
              title="Simulacro de examen"
              description="30 preguntas en 30 minutos y la corrección al final, como en el examen de la DGT."
              meta="30 preguntas · 30 min · máx. 3 fallos"
              ctaLabel="Empezar simulacro"
            />
          </li>
          <li>
            <PracticeModeCard
              href="/practice"
              track={{ kind: "study_mode", studyMode: "practice", entryPoint: "home" }}
              icon={<ModeIcon mode="practice" className="h-6 w-6" />}
              title="Práctica rápida"
              description="10 preguntas al azar con la respuesta y la explicación justo después de contestar."
              meta="10 preguntas · sin tiempo"
              ctaLabel="Practicar ahora"
            />
          </li>
          <li>
            <PracticeModeCard
              href="/mistakes"
              track={{ kind: "study_mode", studyMode: "mistakes", entryPoint: "home" }}
              icon={<ModeIcon mode="mistakes" className="h-6 w-6" />}
              title="Repasar errores"
              description="Vuelve a las preguntas que has fallado hasta que dejes de fallarlas."
              meta="Solo tus fallos · sin tiempo"
              ctaLabel="Repasar fallos"
              badge={<PendingMistakesBadge />}
            />
          </li>
          {JUGAR_PUBLIC_LINKS ? (
            <li>
              <PracticeModeCard
                href="/jugar"
                icon={<ModeIcon mode="route" className="h-6 w-6" />}
                title="Ruta de autoescuela"
                description="Responde preguntas para avanzar por una ruta. Si fallas, el instructor detiene el coche y te explica la respuesta."
                ctaLabel="Jugar"
              />
            </li>
          ) : null}
        </ul>
      </div>
    </section>
  );
}
