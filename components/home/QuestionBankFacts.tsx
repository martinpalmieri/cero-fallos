import { ArrowLink } from "@/components/ui/ArrowLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { StatItem } from "@/components/ui/StatItem";
import { pageContainerClass } from "@/lib/ui/layout";

type QuestionBankFactsProps = {
  usableQuestions: number;
  totalQuestions: number;
  referenceQuestions: number;
  topicCount: number;
};

export function QuestionBankFacts({
  usableQuestions,
  totalQuestions,
  referenceQuestions,
  topicCount,
}: QuestionBankFactsProps) {
  return (
    <section
      aria-labelledby="banco-heading"
      className="border-y border-border bg-surface py-10 sm:py-14"
    >
      <div
        className={`${pageContainerClass} grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-14`}
      >
        <div className="flex flex-col gap-3">
          <Eyebrow>Banco de preguntas</Eyebrow>
          <h2
            id="banco-heading"
            className="font-heading text-2xl font-extrabold leading-tight tracking-[-0.025em] text-foreground sm:text-[2rem]"
          >
            Preguntas tipo examen, revisadas de forma continua
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            Redactadas para practicar con el formato del examen y corregidas con
            los reportes de quienes practican. Cero Fallos no está afiliado a la
            DGT.
          </p>
          <ArrowLink href="/fuentes">Fuentes y transparencia</ArrowLink>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-border bg-border">
          <StatItem
            className="bg-surface p-5"
            label="Preguntas para practicar"
            value={usableQuestions}
          />
          <StatItem
            className="bg-surface p-5"
            label="Temas del examen"
            value={topicCount}
          />
          <StatItem
            className="bg-surface p-5"
            label="Preguntas por simulacro"
            value={30}
          />
          <StatItem
            className="bg-surface p-5"
            label="Preguntas en el banco"
            value={totalQuestions}
            hint={
              referenceQuestions > 0
                ? `${referenceQuestions} son de referencia interna y no salen en los tests.`
                : undefined
            }
          />
        </dl>
      </div>
    </section>
  );
}
