import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";

import { CampusMap } from "@/components/CampusMap";
import { CircleMembers } from "@/components/circle/CircleMembers";
import { CostComparison } from "@/components/circle/CostComparison";
import { DemoNote } from "@/components/DemoNote";
import { EmptyState } from "@/components/EmptyState";
import { PaymentPicker } from "@/components/PaymentPicker";
import { Button } from "@/components/ui/button";
import { DELIVERY_POINT } from "@/data/campuses";
import { inr } from "@/lib/format";
import { INDIVIDUAL_DELIVERY_FEE, type MatchOutcome } from "@/lib/matching";
import { matchingService } from "@/lib/matching-service";
import { useStore, type PaymentMethod } from "@/lib/store";

export const Route = createFileRoute("/matching")({
  head: () => ({
    meta: [
      { title: "Finding your Campus Circle | CampusCircle" },
      { name: "description", content: "CampusCircle is checking for compatible orders from your campus." },
      { property: "og:title", content: "Finding your Campus Circle | CampusCircle" },
      { property: "og:description", content: "Automatic matching of compatible campus orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MatchingPage,
});

const checks = [
  "Students from the same campus",
  "Restaurants in the same locality",
  "Compatible delivery times",
  "A feasible pickup route",
  "Delivery to the same College Main Gate",
];

function MatchingPage() {
  const { campus, studentOrder, cartTotal, placeOrder } = useStore();
  const navigate = useNavigate();
  const [outcome, setOutcome] = useState<MatchOutcome | null>(null);
  const [waited, setWaited] = useState(false);
  const [payment, setPayment] = useState<PaymentMethod>("UPI");

  useEffect(() => {
    if (!studentOrder) return;
    let cancelled = false;
    setOutcome(null);
    void matchingService.findMatch({ order: studentOrder, afterWaitWindow: waited }).then((result) => {
      if (!cancelled) setOutcome(result);
    });
    return () => {
      cancelled = true;
    };
  }, [studentOrder, waited]);

  if (!studentOrder) {
    return (
      <EmptyState
        title="Nothing to match yet"
        text="Pick a restaurant and add some food first."
        action={
          <Button asChild className="rounded-full">
            <Link to="/circles">Browse restaurants</Link>
          </Button>
        }
      />
    );
  }

  const confirm = (result: MatchOutcome | null) => {
    placeOrder({ outcome: result, paymentMethod: payment });
    void navigate({ to: "/orders" });
  };

  if (!outcome) {
    return (
      <main className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-14 text-center sm:px-6" aria-live="polite">
        <div className="relative grid size-40 place-items-center">
          <span className="absolute inset-0 rounded-full border-2 border-primary animate-ring" aria-hidden="true" />
          <span className="absolute inset-3 rounded-full border-4 border-dashed border-primary animate-orbit" aria-hidden="true" />
          <span className="grid size-20 place-items-center rounded-full bg-primary text-primary-foreground">
            <MapPin className="size-8" aria-hidden="true" />
          </span>
        </div>
        <h1 className="mt-8 text-3xl font-extrabold">Finding your Campus Circle…</h1>
        <p className="mt-2 text-muted-foreground">
          {waited ? "Checking orders placed during the matching window." : `Checking other ${campus.shortName} orders.`}
        </p>
        <ul className="mt-6 w-full space-y-2 text-left">
          {checks.map((c, i) => (
            <li
              key={c}
              className="animate-rise rounded-2xl bg-card px-4 py-3 text-sm font-semibold shadow-card"
              style={{ animationDelay: `${i * 550}ms` }}
            >
              {i + 1}. {c}
            </li>
          ))}
        </ul>
      </main>
    );
  }

  if (outcome.status === "none") {
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-extrabold">No compatible campus orders found right now.</h1>
        <p className="mt-2 text-muted-foreground">
          You can wait a short while for more orders, or get your food delivered on its own.
        </p>
        <div className="mt-6 space-y-5 rounded-3xl bg-card p-5 shadow-card">
          <PaymentPicker value={payment} onChange={setPayment} />
          <dl className="space-y-1.5 border-t border-border pt-4 text-sm">
            <div className="flex justify-between"><dt>Food total</dt><dd className="tabular-nums">{inr(cartTotal)}</dd></div>
            <div className="flex justify-between"><dt>Regular delivery</dt><dd className="tabular-nums">{inr(INDIVIDUAL_DELIVERY_FEE)}</dd></div>
            <div className="flex justify-between font-bold"><dt>To pay</dt><dd className="tabular-nums">{inr(cartTotal + INDIVIDUAL_DELIVERY_FEE)}</dd></div>
          </dl>
          <div className="grid gap-3 sm:grid-cols-2">
            {!waited && (
              <Button variant="outline" size="lg" className="h-12 rounded-full font-bold" onClick={() => setWaited(true)}>
                Wait for a short matching window
              </Button>
            )}
            <Button size="lg" className="h-12 rounded-full font-bold" onClick={() => confirm(null)}>
              Continue with Regular Delivery
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const { pricing } = outcome;
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <header>
        <p className="text-sm font-bold text-primary-deep">
          {pricing.members} students · {pricing.stops} restaurants
        </p>
        <h1 className="mt-1 text-4xl font-extrabold sm:text-5xl">Your Campus Circle is Ready!</h1>
        <p className="mt-2 flex items-center gap-1.5 text-muted-foreground">
          <MapPin className="size-4 text-primary-deep" aria-hidden="true" />
          Common pickup point: {campus.shortName} {DELIVERY_POINT}
        </p>
      </header>
      <CircleMembers
        members={outcome.members.map((m, index) => ({
          name: m.studentName,
          isYou: index === 0,
          restaurantName: m.restaurantName,
          lines: m.lines,
        }))}
      />
      <CostComparison pricing={pricing} />
      <CampusMap campus={campus} stops={outcome.restaurants} showRoutes />
      <DemoNote>Sample matching data. Each student confirms and pays for their own order.</DemoNote>
      <section className="space-y-5 rounded-3xl bg-card p-5 shadow-card">
        <PaymentPicker value={payment} onChange={setPayment} />
        <div className="flex justify-between border-t border-border pt-4 font-bold">
          <span>To pay (food + your delivery share)</span>
          <span className="tabular-nums">{inr(cartTotal + pricing.sharePerStudent)}</span>
        </div>
        <Button size="lg" className="h-14 w-full rounded-full text-base font-bold shadow-lift" onClick={() => confirm(outcome)}>
          Confirm CampusCircle Order
        </Button>
      </section>
    </main>
  );
}
