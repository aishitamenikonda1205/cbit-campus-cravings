import { inr } from "@/lib/format";
import type { CirclePricing } from "@/lib/matching";

export function CostComparison({ pricing }: { pricing: CirclePricing }) {
  const { members, stops, individualFee, circleTotal, sharePerStudent, savedPerStudent } = pricing;
  return (
    <section aria-labelledby="cost-heading" className="rounded-3xl bg-card p-5 shadow-card sm:p-6">
      <h2 id="cost-heading" className="text-xl font-extrabold">
        Delivery charge
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-muted p-4">
          <p className="text-sm font-semibold text-muted-foreground">Ordering alone</p>
          <p className="mt-1 font-display text-3xl font-extrabold text-muted-foreground line-through decoration-2">
            {inr(individualFee)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">Individual delivery charge per student</p>
        </div>
        <div className="rounded-2xl bg-primary p-4 text-primary-foreground">
          <p className="text-sm font-semibold">In your Campus Circle</p>
          <p className="mt-1 font-display text-3xl font-extrabold" data-testid="circle-share">
            {inr(sharePerStudent)}
          </p>
          <p className="mt-1 text-xs">Your share of the coordinated delivery</p>
        </div>
      </div>
      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">
            Shared delivery charge ({stops} {stops === 1 ? "restaurant" : "restaurants"}, one trip)
          </dt>
          <dd className="font-bold tabular-nums">{inr(circleTotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted-foreground">
            Split between {members} students ({inr(circleTotal)} ÷ {members})
          </dt>
          <dd className="font-bold tabular-nums">{inr(sharePerStudent)} each</dd>
        </div>
        <div className="flex justify-between gap-4 rounded-xl bg-success-soft px-3 py-2 text-success">
          <dt className="font-bold">Each student saves</dt>
          <dd className="font-extrabold tabular-nums" data-testid="circle-saved">
            {inr(savedPerStudent)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
