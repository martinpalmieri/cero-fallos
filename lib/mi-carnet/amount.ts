/**
 * Parses a euro amount typed on any keyboard into integer cents.
 *
 * Spanish keyboards give "12,50"; many iPhones set to English, and people
 * copying from receipts, give "12.50". Both mean 12.50 €. Thousands
 * separators are accepted only when they are unambiguous ("1.250,50",
 * "1,250.50", "1.250.000"). Anything that could mean two different amounts,
 * such as "1,250" or "1.250" (1,25 € or 1250 €?), is rejected so the form can
 * ask again instead of silently saving the wrong figure. Nothing is stripped
 * except spaces and the euro sign: "-50" and "1e3" are invalid, not 50 or 13.
 */
export type EuroInput =
  | { status: "empty" }
  | { status: "invalid" }
  | { status: "ok"; cents: number };

const MAX_EUROS_DIGITS = 9;

export function parseEuroInput(raw: string): EuroInput {
  const value = raw.replace(/[\s  €]/g, "");
  if (value === "") return { status: "empty" };
  if (!/^[\d.,]+$/.test(value) || !/\d/.test(value)) return { status: "invalid" };

  const dots = value.split(".").length - 1;
  const commas = value.split(",").length - 1;
  let integer: string;
  let fraction = "";
  let thousands: "." | "," | null = null;

  if (dots && commas) {
    // The last separator is the decimal one; the other groups thousands.
    const decimal = value.lastIndexOf(".") > value.lastIndexOf(",") ? "." : ",";
    thousands = decimal === "." ? "," : ".";
    const at = value.lastIndexOf(decimal);
    if (value.split(decimal).length - 1 !== 1) return { status: "invalid" };
    integer = value.slice(0, at);
    fraction = value.slice(at + 1);
  } else if (dots || commas) {
    const sep = dots ? "." : ",";
    const count = dots || commas;
    const parts = value.split(sep);
    const last = parts[parts.length - 1];
    if (count > 1) {
      thousands = sep;
      integer = value;
    } else if (last.length === 3) {
      // "1.250" or "1,250": 1250 € in one convention, 1,25 € in the other.
      return { status: "invalid" };
    } else {
      integer = parts[0];
      fraction = last;
    }
  } else {
    integer = value;
  }

  if (thousands) {
    if (!new RegExp(`^\\d{1,3}(\\${thousands}\\d{3})+$`).test(integer))
      return { status: "invalid" };
    integer = integer.split(thousands).join("");
  }
  if (integer === "") integer = "0";
  if (!/^\d+$/.test(integer) || !/^\d{0,2}$/.test(fraction))
    return { status: "invalid" };
  const digits = integer.replace(/^0+(?=\d)/, "");
  if (digits.length > MAX_EUROS_DIGITS) return { status: "invalid" };
  const cents = Number(digits) * 100 + Number(fraction.padEnd(2, "0") || 0);
  if (!Number.isSafeInteger(cents)) return { status: "invalid" };
  return { status: "ok", cents };
}

/** Editable text for a stored amount: no thousands separators, comma
 *  decimals, so it always parses back to the same cents ("1250", "12,50"). */
export function formatEuroInput(cents: number): string {
  const euros = Math.trunc(cents / 100);
  const rest = Math.abs(cents % 100);
  return rest ? `${euros},${String(rest).padStart(2, "0")}` : String(euros);
}
