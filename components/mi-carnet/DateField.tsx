"use client";
import { useState } from "react";
import { accountInput } from "@/components/accounts/AccountShell";
import type { EvidenceDate } from "@/lib/mi-carnet/schema";
export function DateField({
  name,
  label,
  initial,
}: {
  name: string;
  label: string;
  initial: EvidenceDate;
}) {
  const [precision, setPrecision] = useState(initial.precision);
  const [value, setValue] = useState(initial.value ?? "");
  return (
    <fieldset className="space-y-2">
      <legend className="font-semibold">{label}</legend>
      <label className="block">
        <span className="sr-only">Precisión: {label}</span>
        <select
          name={`${name}.precision`}
          className={accountInput}
          value={precision}
          onChange={(event) => {
            setPrecision(event.target.value as EvidenceDate["precision"]);
            setValue("");
          }}
        >
          <option value="unknown">No sé la fecha</option>
          <option value="exact">Día exacto</option>
          <option value="estimated">Día aproximado</option>
          <option value="month">Solo sé el mes</option>
        </select>
      </label>
      {precision !== "unknown" && (
        <label className="block">
          <span className="sr-only">{label}</span>
          <input
            name={`${name}.value`}
            type={precision === "month" ? "month" : "date"}
            min={precision === "month" ? "1900-01" : "1900-01-01"}
            max={precision === "month" ? "2100-12" : "2100-12-31"}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className={accountInput}
            required
          />
        </label>
      )}
    </fieldset>
  );
}
export function readDate(data: FormData, name: string): EvidenceDate {
  const precision = data.get(`${name}.precision`);
  // Select options are bounded; full schema validation follows before storage.
  return {
    precision: precision as EvidenceDate["precision"],
    value:
      precision === "unknown" ? null : String(data.get(`${name}.value`) ?? ""),
  };
}
