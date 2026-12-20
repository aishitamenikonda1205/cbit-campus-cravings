import { inr } from "@/lib/format";
import type { OrderLine } from "@/lib/matching";

export function OrderLines({ lines, showPrices = true }: { lines: OrderLine[]; showPrices?: boolean }) {
  return (
    <ul className="space-y-1.5 text-sm">
      {lines.map((line) => (
        <li key={line.name} className="flex justify-between gap-3">
          <span className="min-w-0">
            <span className="font-semibold tabular-nums">{line.qty} ×</span> {line.name}
          </span>
          {showPrices && <span className="shrink-0 tabular-nums">{inr(line.qty * line.price)}</span>}
        </li>
      ))}
    </ul>
  );
}
