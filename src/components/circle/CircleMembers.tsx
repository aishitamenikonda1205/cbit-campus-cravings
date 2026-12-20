import { Store, UserRound } from "lucide-react";

import { OrderLines } from "@/components/OrderLines";
import type { CircleMember } from "@/lib/store";
import { cn } from "@/lib/utils";

export function CircleMembers({ members }: { members: CircleMember[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {members.map((m, index) => (
        <li
          key={`${m.name}-${index}`}
          className={cn(
            "animate-rise rounded-3xl bg-card p-4 shadow-card",
            m.isYou && "ring-2 ring-primary",
          )}
          style={{ animationDelay: `${index * 90}ms` }}
        >
          <div className="flex items-center gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">
              <UserRound className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-bold">{m.isYou ? "You" : m.name}</p>
              <p className="flex items-center gap-1 truncate text-sm text-muted-foreground">
                <Store className="size-3.5 shrink-0" aria-hidden="true" />
                {m.restaurantName}
              </p>
            </div>
          </div>
          <div className="mt-3 border-t border-border pt-3">
            <OrderLines lines={m.lines} showPrices={false} />
          </div>
        </li>
      ))}
    </ul>
  );
}
