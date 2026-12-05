import { StatusPill } from "@/components/permiso-b/StatusPill";
import type { VehicleRule } from "@/lib/permiso-b/content";
import {
  VEHICLES_WITHOUT_TRAILER,
  VEHICLES_WITH_TRAILER,
} from "@/lib/permiso-b/content";

type RuleTableProps = {
  caption: string;
  rules: VehicleRule[];
};

function RuleTable({ caption, rules }: RuleTableProps) {
  return (
    <div className="overflow-hidden rounded-card border border-border bg-surface">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border bg-muted/40">
            <th
              scope="col"
              className="px-4 py-2.5 text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground sm:px-5"
            >
              Vehículo
            </th>
            <th
              scope="col"
              className="w-px px-4 py-2.5 text-right text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground sm:px-5"
            >
              Con el B
            </th>
          </tr>
        </thead>
        <tbody>
          {rules.map((rule) => (
            <tr
              key={rule.vehicle}
              className="border-b border-border last:border-b-0"
            >
              <th scope="row" className="px-4 py-3.5 text-left align-top sm:px-5">
                <span className="block text-sm font-bold leading-snug text-foreground sm:text-[0.95rem]">
                  {rule.vehicle}
                </span>
                <span className="mt-1 block text-sm font-normal leading-relaxed text-muted-foreground">
                  {rule.limit}
                </span>
              </th>
              <td className="px-4 py-3.5 text-right align-top sm:px-5">
                <StatusPill status={rule.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function VehicleEligibilityTables() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
          Sin remolque
        </h3>
        <RuleTable
          caption="Vehículos que autoriza el permiso B sin remolque y su límite principal"
          rules={VEHICLES_WITHOUT_TRAILER}
        />
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="font-heading text-lg font-bold tracking-tight text-foreground">
          Con remolque o caravana
        </h3>
        <RuleTable
          caption="Remolques, caravanas y conjuntos que autoriza el permiso B"
          rules={VEHICLES_WITH_TRAILER}
        />
      </div>
    </div>
  );
}
