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
import { JUGAR_PUBLIC_LINKS } from "@/lib/features/jugar";
import { siteConfig } from "@/lib/site";

const containerClass =
  "mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8";

export const metadata: Metadata = {
  title: "Cero Fallos - Practica el teórico del permiso B",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteConfig.name,
    description: siteConfig.ogDescription,
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.ogDescription,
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
            <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-[-0.045em] text-foreground sm:text-4xl lg:text-5xl">
              Aprueba el teórico practicando hasta llegar a cero fallos.
            </h1>
            <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Tests tipo DGT para el permiso B, repaso de errores y simulacros
              de 30 preguntas cronometrados.
            </p>
            <p className="max-w-lg text-sm text-muted-foreground">
              Una forma rápida y limpia de practicar el teórico, sin
              distracciones.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/test"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-primary px-6 text-sm font-extrabold text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover sm:w-auto"
              >
                Empezar simulacro
              </Link>
              <Link
                href="/practice"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-border-strong bg-surface px-6 text-sm font-bold text-foreground transition-colors hover:border-foreground hover:bg-muted sm:w-auto"
              >
                Practicar preguntas
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-card border border-border bg-surface p-4 shadow-card sm:p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="font-heading text-sm font-bold uppercase tracking-[0.08em] text-muted-foreground">
                  Simulacro tipo examen
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-warning-soft px-2.5 py-1 font-heading text-xs font-bold text-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
                  0 fallos
                </span>
              </div>
              <div
                className="mb-4 h-1 overflow-hidden rounded-full bg-muted"
                role="presentation"
                aria-hidden
              >
                <div className="h-full w-2/3 rounded-full bg-primary" />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <StatusPill label="30 preguntas" />
                <StatusPill label="30 minutos" />
                <StatusPill label="Máximo 3 fallos" />
              </div>
            </div>
            <div className="rounded-card bg-primary p-6 text-primary-foreground shadow-soft">
              <p className="font-heading text-sm font-bold uppercase tracking-[0.08em] opacity-90">
                Modo examen
              </p>
              <p className="mt-1 font-heading text-2xl font-extrabold tracking-tight">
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
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <DailyRecommendation questions={publishedQuestions} />
          <HomeProgress questions={publishedQuestions} />
        </div>
      </section>

      <section className={`${containerClass} py-8`}>
        <h2 className="mb-6 font-heading text-2xl font-extrabold tracking-tight text-foreground">
          Modos de práctica
        </h2>
        <div
          className={`grid gap-4 md:grid-cols-2 ${JUGAR_PUBLIC_LINKS ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
        >
          <ModeCard
            title="Práctica rápida"
            description="Pregunta por pregunta con feedback inmediato."
            href="/practice"
            icon="practice"
          />
          <ModeCard
            title="Repasar fallos"
            description="Vuelve sobre las preguntas que más te cuestan."
            href="/mistakes"
            variant="strong"
            icon="mistakes"
          />
          <ModeCard
            title="Simulacro DGT"
            description="30 preguntas, 30 minutos, resultado al final."
            href="/test"
            variant="primary"
            icon="exam"
          />
          {JUGAR_PUBLIC_LINKS ? (
            <ModeCard
              title="Ruta de autoescuela"
              description="Responde preguntas para avanzar por una ruta. Si fallas, el instructor detiene el coche y te explica la respuesta."
              href="/jugar"
              icon="route"
            />
          ) : null}
        </div>
      </section>

      <section className={`${containerClass} py-6 sm:py-8`}>
        <h2 className="mb-4 font-heading text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
          Más formas de practicar el permiso B
        </h2>
        <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-x-6 sm:gap-y-2">
          <li>
            <Link
              href="/examen-dgt"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Examen DGT
            </Link>
          </li>
          <li>
            <Link
              href="/test-dgt"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Test DGT
            </Link>
          </li>
          <li>
            <Link
              href="/permiso-b"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Permiso B
            </Link>
          </li>
          <li>
            <Link
              href="/que-se-puede-conducir-con-el-permiso-b"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Qué se puede conducir con el permiso B
            </Link>
          </li>
          <li>
            <Link
              href="/test-permiso-b"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Test permiso B
            </Link>
          </li>
          <li>
            <Link
              href="/resumen-teorico-permiso-b"
              className="inline-flex min-h-11 items-center text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Resumen teórico permiso B
            </Link>
          </li>
        </ul>
      </section>

      <section className={`${containerClass} py-6 sm:py-8`}>
        <div className="flex flex-col gap-4 rounded-card border border-dashed border-border bg-muted/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="font-heading text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
              Después del teórico
            </p>
            <h2 className="mt-1 font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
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
            className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-strong bg-surface px-5 text-sm font-bold text-foreground transition-colors hover:border-foreground hover:bg-muted"
          >
            Ver guía de primer coche
          </FirstCarTrackedLink>
        </div>
      </section>

      <section className={`${containerClass} py-8`}>
        <h2 className="mb-6 font-heading text-2xl font-extrabold tracking-tight text-foreground">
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
          <h2 className="font-heading text-2xl font-extrabold tracking-tight text-foreground">
            Temas disponibles
          </h2>
          <Link
            href="/temas"
            className="font-heading text-sm font-bold text-foreground transition-colors hover:text-primary"
          >
            Ver todos los temas →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {topicRows.map(([topicId, count]) => (
            <TopicChip
              key={topicId}
              topicId={topicId}
              label={getTopicLabel(topicId)}
              count={count}
              href={`/temas/${topicId}`}
            />
          ))}
        </div>
      </section>

      <section className={`${containerClass} py-12`}>
        <div className="flex flex-col items-start gap-4 rounded-card bg-surface-strong px-8 py-10 text-white shadow-card sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-heading text-2xl font-extrabold tracking-tight text-inherit">
              ¿Listo para el simulacro?
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-white/80">
              30 preguntas en 30 minutos. Máximo 3 fallos para aprobar.
            </p>
          </div>
          <Link
            href="/test"
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-primary px-6 text-sm font-extrabold text-primary-foreground shadow-soft transition-colors hover:bg-primary-hover"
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
    <span className="inline-flex items-center justify-center rounded-brand bg-muted px-3 py-2 text-center font-heading text-sm font-bold text-foreground">
      {label}
    </span>
  );
}
