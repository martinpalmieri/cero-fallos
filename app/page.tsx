import type { Metadata } from "next";
import Link from "next/link";
import { FirstCarTrackedLink } from "@/components/FirstCarTrackedLink";
import { DailyRecommendation } from "@/components/DailyRecommendation";
import { HomeProgress } from "@/components/HomeProgress";
import { ModeCard } from "@/components/ModeCard";
import { StatCard } from "@/components/StatCard";
import { TopicChip } from "@/components/TopicChip";
import { getPublishedQuestions } from "@/lib/questions/loadQuestions";
import { getQuestionStats } from "@/lib/questions/stats";
import { getTopicLabel, getTopics } from "@/lib/questions/topics";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export const metadata: Metadata = {
  title: "Test teórico permiso B gratis",
  description:
    "Practica preguntas tipo DGT, haz simulacros de 30 preguntas y repasa tus fallos para preparar el examen teórico del permiso B.",
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  const stats = getQuestionStats();
  const topics = getTopics();
  const publishedQuestions = getPublishedQuestions();

  const publishedByTopic = new Map<string, number>();
  for (const question of publishedQuestions) {
    publishedByTopic.set(
      question.topic,
      (publishedByTopic.get(question.topic) ?? 0) + 1,
    );
  }

  const topicRows = [...publishedByTopic.entries()].sort(([idA, a], [idB, b]) => {
    if (b !== a) return b - a;
    return getTopicLabel(idA).localeCompare(getTopicLabel(idB), "es");
  });

  const referenceCount = stats.byStatus.reference_only ?? 0;

  return (
    <main className="flex flex-1 flex-col">
      <section className={`${containerClass} pb-6 pt-4 sm:pb-8 sm:pt-8`}>
        <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12">
          <div className="flex flex-col gap-4 sm:gap-6">
            <h1 className="font-serif text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              Aprueba el teórico practicando hasta llegar a cero fallos.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Tests tipo DGT para el permiso B, repaso de errores y simulacros
              de 30 preguntas cronometrados.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/test"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 sm:w-auto"
              >
                Empezar simulacro
              </Link>
              <Link
                href="/practice"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border bg-surface px-6 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30 sm:w-auto"
              >
                Practicar preguntas
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
              <p className="mb-4 text-sm font-medium text-muted-foreground">
                Simulacro tipo examen
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                <StatusPill label="30 preguntas" />
                <StatusPill label="30 minutos" />
                <StatusPill label="Máximo 3 fallos" />
              </div>
            </div>
            <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
              <p className="text-sm font-medium opacity-90">Modo examen</p>
              <p className="mt-1 font-serif text-2xl font-semibold">
                Sin feedback hasta el final
              </p>
              <p className="mt-2 text-sm leading-relaxed opacity-90">
                Como en el examen oficial: respondes las 30 y al terminar ves
                el resultado.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className={`${containerClass} py-8`}>
        <div className="grid items-stretch gap-6 lg:grid-cols-2">
          <DailyRecommendation questions={publishedQuestions} />
          <HomeProgress questions={publishedQuestions} />
        </div>
      </section>

      <section className={`${containerClass} py-8`}>
        <h2 className="mb-6 font-serif text-2xl font-semibold text-foreground">
          Modos de práctica
        </h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <ModeCard
            title="Práctica rápida"
            description="Pregunta por pregunta con feedback inmediato."
            href="/practice"
          />
          <ModeCard
            title="Repasar fallos"
            description="Vuelve sobre las preguntas que más te cuestan."
            href="/mistakes"
            variant="strong"
          />
          <ModeCard
            title="Simulacro DGT"
            description="30 preguntas, 30 minutos, resultado al final."
            href="/test"
            variant="primary"
          />
          <ModeCard
            title="Ruta de autoescuela"
            description="Convierte el repaso en un trayecto: responde preguntas para avanzar y deja que el instructor te corrija cuando falles."
            href="/jugar"
          />
        </div>
      </section>

      <section className={`${containerClass} py-6 sm:py-8`}>
        <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-border/80 bg-muted/20 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Después del teórico
            </p>
            <h2 className="mt-1 font-serif text-xl font-semibold text-foreground sm:text-2xl">
              Elegir tu primer coche
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Cuando empiezas a conducir, elegir coche puede ser más difícil que
              aprobar el examen. Hemos preparado una guía para encontrar una
              opción barata, fiable y sensata.
            </p>
          </div>
          <FirstCarTrackedLink
            href="/primer-coche"
            source="homepage"
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-muted/30"
          >
            Ver guía de primer coche
          </FirstCarTrackedLink>
        </div>
      </section>

      <section className={`${containerClass} py-8`}>
        <h2 className="mb-6 font-serif text-2xl font-semibold text-foreground">
          Banco de preguntas
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatCard label="Preguntas totales" value={stats.total} />
          <StatCard label="Usables en test" value={stats.usableForTests} />
          <StatCard label="De referencia" value={referenceCount} />
          <StatCard label="Temas" value={topics.length} />
        </div>
      </section>

      <section id="temas" className={`${containerClass} py-8`}>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            Temas disponibles
          </h2>
          <Link
            href="/temas"
            className="text-sm font-semibold text-primary hover:opacity-80"
          >
            Ver todos los temas →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topicRows.map(([topicId, count]) => (
            <TopicChip
              key={topicId}
              label={getTopicLabel(topicId)}
              count={count}
              href={`/temas/${topicId}`}
            />
          ))}
        </div>
      </section>

      <section className={`${containerClass} py-12`}>
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-surface-strong px-8 py-10 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold">
              ¿Listo para el simulacro?
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/80">
              30 preguntas en 30 minutos. Máximo 3 fallos para aprobar.
            </p>
          </div>
          <Link
            href="/test"
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Empezar simulacro
          </Link>
        </div>
      </section>
    </main>
  );
}

function StatusPill({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center justify-center rounded-xl bg-accent px-3 py-2 text-center text-sm font-semibold text-foreground">
      {label}
    </span>
  );
}
