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
      <circle cx="5.5" cy="18" r="2" />
      <circle cx="18.5" cy="6" r="2" />
      <path d="M7.5 18c2.5 0 3.5-2 5-4.5S15.5 8 18.5 8" />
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

export function IconChecklist(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <path d="M7.5 8.5l1.5 1.5 3-3" />
      <path d="M7.5 15l1.5 1.5 3-3" />
      <path d="M14.5 9h2.5M14.5 15.5h2.5" />
    </IconBase>
  );
}

export function IconClock(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </IconBase>
  );
}

export function IconPlay(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 5.5v13l10-6.5-10-6.5z" fill="currentColor" />
    </IconBase>
  );
}

export function IconList(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9.5 7H20M9.5 12H20M9.5 17H20" />
      <circle cx="5" cy="7" r="1" fill="currentColor" stroke="none" />
      <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="5" cy="17" r="1" fill="currentColor" stroke="none" />
    </IconBase>
  );
}

export function IconBolt(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M13 3L5 13.5h6L10 21l8.5-10.5h-6L13 3z" />
    </IconBase>
  );
}

export function IconArrowRight(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </IconBase>
  );
}

export function IconChevronRight(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 6l6 6-6 6" />
    </IconBase>
  );
}

function IconYield(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3.5 5h17L12 20.5 3.5 5z" />
    </IconBase>
  );
}

function IconFirstAid(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M9 7V5h6v2" />
      <path d="M12 10.5v6M9 13.5h6" />
    </IconBase>
  );
}

function IconUsers(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.6-3 2.8-5 5.5-5s4.9 2 5.5 5" />
      <circle cx="16.5" cy="9" r="2.5" />
      <path d="M16.5 14c2.2.2 3.6 1.9 4 4.5" />
    </IconBase>
  );
}

function IconEye(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="3" />
    </IconBase>
  );
}

function IconBike(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="5.5" cy="16" r="3.5" />
      <circle cx="18.5" cy="16" r="3.5" />
      <path d="M5.5 16L9 9.5h6l3.5 6.5" />
      <path d="M9 9.5l3.5 6.5" />
      <path d="M13.5 6.5H16l-1 3" />
    </IconBase>
  );
}

function IconHeadlight(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M13 6.5c4 0 7 2.5 7 5.5s-3 5.5-7 5.5V6.5z" />
      <path d="M3.5 8.5H10M3.5 12H10M3.5 15.5H10" />
    </IconBase>
  );
}

function IconWheel(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5V9M12 15v5.5M3.5 12H9M15 12h5.5" />
    </IconBase>
  );
}

function IconSteeringWheel(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="2" />
      <path d="M3.8 10.5h6.2l2 1.5 2-1.5h6.2" />
      <path d="M12 14v6.5" />
    </IconBase>
  );
}

export type ModeIconKey = "practice" | "mistakes" | "exam" | "route";

const MODE_ICONS: Record<ModeIconKey, (props: IconProps) => ReactNode> = {
  practice: IconBolt,
  mistakes: IconRefresh,
  exam: IconClock,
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
  prioridad: IconYield,
  senales: IconAlertTriangle,
  documentacion: IconDocument,
  maniobras: IconSteeringWheel,
  "velocidad-distancias": IconGauge,
  "estado-conductor": IconUser,
  accidentes: IconFirstAid,
  seguridad: IconShield,
  "puntos-sanciones": IconScale,
  vehiculo: IconCar,
  definiciones: IconBook,
  obligaciones: IconChecklist,
  luces: IconHeadlight,
  via: IconRoad,
  "personas-cargas": IconUsers,
  "conduccion-segura": IconEye,
  "conduccion-preventiva": IconRoute,
  mecanica: IconWheel,
  "movilidad-personal": IconBike,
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
        "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-muted text-foreground"
      }
    >
      <TopicIcon topicId={topicId} />
    </span>
  );
}
