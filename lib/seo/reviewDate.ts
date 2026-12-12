const reviewDateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** "2026-12-12" -> "12 de diciembre de 2026". */
export function formatReviewDate(isoDate: string): string {
  return reviewDateFormatter.format(new Date(`${isoDate}T00:00:00.000Z`));
}
