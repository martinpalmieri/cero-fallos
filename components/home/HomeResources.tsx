import Link from "next/link";
import { FirstCarTrackedLink } from "@/components/FirstCarTrackedLink";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { buttonClass } from "@/lib/ui/buttonClasses";
import { IconChevronRight } from "@/lib/ui/icons";
import { cardClass, pageContainerClass } from "@/lib/ui/layout";

const PERMISO_B_LINKS = [
  { href: "/examen-dgt", label: "Examen DGT" },
  { href: "/test-dgt", label: "Test DGT" },
  { href: "/permiso-b", label: "Permiso B" },
  {
    href: "/que-se-puede-conducir-con-el-permiso-b",
    label: "Qué se puede conducir con el permiso B",
  },
  { href: "/test-permiso-b", label: "Test permiso B" },
  { href: "/resumen-teorico-permiso-b", label: "Resumen teórico permiso B" },
] as const;

export function HomeResources() {
  return (
    <section aria-label="Guías y recursos" className="py-10 sm:py-14">
      <div className={`${pageContainerClass} grid gap-4 lg:grid-cols-2`}>
        <div className={`p-5 sm:p-8 ${cardClass}`}>
          <h2 className="font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Más formas de practicar el permiso B
          </h2>
          <ul className="mt-4 divide-y divide-border border-t border-border">
            {PERMISO_B_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group flex min-h-12 items-center justify-between gap-3 py-2 text-sm font-semibold text-foreground transition-colors hover:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:text-base"
                >
                  {link.label}
                  <IconChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform motion-safe:group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-3 rounded-card border border-border bg-muted p-5 sm:p-8">
          <Eyebrow>Después del teórico</Eyebrow>
          <h2 className="font-heading text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            Elegir tu primer coche
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Cuando empiezas a conducir, elegir coche puede ser más difícil que
            aprobar el examen. Hemos preparado una guía para encontrar una opción
            barata, fiable y sensata.
          </p>
          <FirstCarTrackedLink
            href="/primer-coche"
            source="homepage"
            className={`${buttonClass({ variant: "secondary" })} mt-auto w-full sm:w-fit`}
          >
            Ver guía de primer coche
          </FirstCarTrackedLink>
        </div>
      </div>
    </section>
  );
}
