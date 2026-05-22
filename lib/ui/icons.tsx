import type { ReactNode, SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function IconBase({ children, ...props }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export function IconCheckCircle(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12l2.5 2.5L16 9" />
    </IconBase>
  );
}

export function IconRefresh(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 12a8 8 0 0 1 13.5-5.5" />
      <path d="M20 7v5h-5" />
      <path d="M20 12a8 8 0 0 1-13.5 5.5" />
      <path d="M4 17v-5h5" />
    </IconBase>
  );
}

export function IconTimer(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 2.5" />
      <path d="M9 3h6" />
    </IconBase>
  );
}

export function IconRoute(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 17c2-4 4-6 8-6s6 2 8 6" />
      <circle cx="7" cy="17" r="2" fill="currentColor" stroke="none" />
      <circle cx="17" cy="17" r="2" fill="currentColor" stroke="none" />
      <path d="M12 5v4" />
    </IconBase>
  );
}

export function IconAlertTriangle(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4L3 20h18L12 4z" />
      <path d="M12 10v4" />
      <circle cx="12" cy="17" r="0.5" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function IconSignpost(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4v16" />
      <path d="M12 7H7l2-3 3 3H7" />
      <path d="M12 13h5l-2 3-3-3h5" />
    </IconBase>
  );
}

export function IconDocument(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 4h8l4 4v12H8V4z" />
      <path d="M16 4v4h4" />
      <path d="M10 12h8M10 16h6" />
    </IconBase>
  );
}

export function IconSteering(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2" />
      <path d="M12 4v3M12 17v3M4 12h3M17 12h3" />
    </IconBase>
  );
}

export function IconGauge(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4a8 8 0 1 0 8 8" />
      <path d="M12 12L16 8" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function IconUser(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="8" r="3" />
      <path d="M6 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
    </IconBase>
  );
}

export function IconShield(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3l8 4v6c0 4.5-3.5 7.5-8 8-4.5-.5-8-3.5-8-8V7l8-4z" />
    </IconBase>
  );
}

export function IconScale(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 4v16" />
      <path d="M6 8h12" />
      <path d="M8 8l-2 6h4l-2-6zM16 8l-2 6h4l-2-6z" />
    </IconBase>
  );
}

export function IconCar(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 11l2-4h10l2 4" />
      <path d="M4 11h16v5H4z" />
      <circle cx="8" cy="16" r="1.5" fill="currentColor" stroke="none" />
      <circle cx="16" cy="16" r="1.5" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function IconBook(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 4h12v16H6z" />
      <path d="M6 8h12M10 4v16" />
    </IconBase>
  );
}

export function IconLight(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3v2" />
      <path d="M8 5l1.5 1.5M16 5l-1.5 1.5" />
      <path d="M12 8a4 4 0 0 0 0 8" />
      <path d="M10 18h4" />
    </IconBase>
  );
}

export function IconRoad(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6l4 14M20 6l-4 14" />
      <path d="M12 8v8" strokeDasharray="2 3" />
    </IconBase>
  );
}

function IconLeaf(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 21c-4-6-4-10 0-14 4 4 4 8 0 14z" />
      <path d="M12 21V7" />
    </IconBase>
  );
}

export type ModeIconKey = "practice" | "mistakes" | "exam" | "route";

const MODE_ICONS: Record<ModeIconKey, (props: IconProps) => ReactNode> = {
  practice: IconCheckCircle,
  mistakes: IconRefresh,
  exam: IconTimer,
  route: IconRoute,
};

export function ModeIcon({
  mode,
  className = "h-5 w-5",
}: {
  mode: ModeIconKey;
  className?: string;
}) {
  const Component = MODE_ICONS[mode];
  return <Component className={className} />;
}

const TOPIC_ICONS: Record<string, (props: IconProps) => ReactNode> = {
  prioridad: IconAlertTriangle,
  senales: IconSignpost,
  documentacion: IconDocument,
  maniobras: IconSteering,
  "velocidad-distancias": IconGauge,
  "estado-conductor": IconUser,
  accidentes: IconAlertTriangle,
  seguridad: IconShield,
  "puntos-sanciones": IconScale,
  vehiculo: IconCar,
  definiciones: IconBook,
  obligaciones: IconDocument,
  luces: IconLight,
  via: IconRoad,
  "personas-cargas": IconUser,
  "conduccion-segura": IconShield,
  "conduccion-preventiva": IconGauge,
  mecanica: IconCar,
  "movilidad-personal": IconRoute,
  "medio-ambiente": IconLeaf,
};

export function TopicIcon({
  topicId,
  className = "h-5 w-5",
}: {
  topicId: string;
  className?: string;
}) {
  const Component = TOPIC_ICONS[topicId] ?? IconBook;
  return <Component className={className} />;
}

export function TopicIconChip({
  topicId,
  className,
}: {
  topicId: string;
  className?: string;
}) {
  return (
    <span
      className={
        className ??
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-foreground"
      }
    >
      <TopicIcon topicId={topicId} />
    </span>
  );
}

export function ModeIconChip({
  mode,
  variant = "default",
}: {
  mode: ModeIconKey;
  variant?: "default" | "strong" | "primary";
}) {
  const chipClass =
    variant === "primary"
      ? "mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary-foreground/15 text-primary-foreground"
      : variant === "strong"
        ? "mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white"
        : "mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-muted text-foreground";

  return (
    <span className={chipClass}>
      <ModeIcon mode={mode} />
    </span>
  );
}
