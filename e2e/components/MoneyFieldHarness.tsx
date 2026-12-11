import { useState } from "react";
import { createRoot } from "react-dom/client";
import { MoneyField, type MoneyValue } from "@/components/mi-carnet/ui";

/** Mounts the real MoneyField, controlled like the tracker forms do, and
 *  shows the last value it reported so the test can read it. */
function Harness({ cents }: { cents: number | null }) {
  const [value, setValue] = useState<MoneyValue>({
    cents,
    unknown: false,
    approx: false,
    invalid: false,
  });
  return (
    <main>
      <MoneyField
        label="¿Cuánto pagaste?"
        cents={value.cents}
        unknown={value.unknown}
        approx={value.approx}
        onChange={setValue}
      />
      <output data-testid="value">{JSON.stringify(value)}</output>
    </main>
  );
}

const initial = new URLSearchParams(location.search).get("cents");
createRoot(document.getElementById("root")!).render(
  <Harness cents={initial === null ? null : Number(initial)} />,
);
