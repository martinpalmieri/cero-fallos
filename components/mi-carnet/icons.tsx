// Simple 24px stroke icons for Mi carnet (no icon dependency).
const paths: Record<string, string> = {
  home: "M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z",
  history: "M3 12a9 9 0 1 0 3-6.7M3 4v4h4M12 8v4l3 2",
  wallet:
    "M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1zM4 7l11-3v3M15 13.5h2",
  car: "M5 16v2M19 16v2M3 16h18v-4l-2-5H5l-2 5zM3 12h18M7 14h.01M17 14h.01",
  plus: "M12 5v14M5 12h14",
  right: "m9 6 6 6-6 6",
  down: "m6 9 6 6 6-6",
  left: "m15 6-6 6 6 6",
  x: "M6 6l12 12M18 6 6 18",
  check: "m5 12 5 5 9-10",
  registration: "M8 4h8l3 3v13H5V4h3M9 11h6M9 15h4",
  dgt: "M4 10h16M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18M12 3l9 5H3z",
  medical:
    "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM9 11h2V9h2v2h2",
  materials: "M5 4h10a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h10",
  lesson: "M5 16v2M19 16v2M3 16h18v-4l-2-5H5l-2 5zM3 12h18M7 14h.01M17 14h.01",
  lesson_pack: "M4 8l8-4 8 4-8 4zM4 12l8 4 8-4M4 16l8 4 8-4",
  exam: "M9 4h6v3H9zM7 5H5v15h14V5h-2M9 13l2 2 4-4",
  theory: "M3 6s3-2 9 0v14c-6-2-9 0-9 0zM21 6s-3-2-9 0v14c6-2 9 0 9 0z",
  transfer: "M7 7h13l-3-3M17 17H4l3 3",
  other: "M6 12h.01M12 12h.01M18 12h.01",
  flag: "M5 21V4M5 4h11l-2 4 2 4H5",
  school: "M3 20h18M5 20V9l7-5 7 5v11M10 20v-5h4v5",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  sum: "M17 5H7l5 7-5 7h10",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  edit: "M4 20h4L19 9l-4-4L4 16zM13 7l4 4",
  alert:
    "M12 9v4M12 17h.01M10.3 4.3 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.3a2 2 0 0 0-3.4 0z",
  offline:
    "M2 8.8a15 15 0 0 1 4.2-2.6M10.7 5.1A15 15 0 0 1 22 8.8M5 12.4a10 10 0 0 1 5.2-2.7M16.7 10.7A10 10 0 0 1 19 12.4M8.5 16a5 5 0 0 1 7 0M12 20h.01M3 3l18 18",
  lock: "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",
  info: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5M12 8h.01",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  download: "M12 4v11M7 10l5 5 5-5M5 20h14",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0",
  archive: "M3 5h18v4H3zM5 9v11h14V9M10 13h4",
};

export function Icon({
  name,
  className = "h-5 w-5",
  label,
}: {
  name: string;
  className?: string;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden={label ? undefined : true}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <path d={paths[name] ?? paths.other} />
    </svg>
  );
}
