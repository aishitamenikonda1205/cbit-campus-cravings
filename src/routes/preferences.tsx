import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Clock, GraduationCap, MapPin, Store } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { OrderLines } from "@/components/OrderLines";
import { Button } from "@/components/ui/button";
import { DELIVERY_POINT } from "@/data/campuses";
import { timeSlots } from "@/data/time-slots";
import { inr } from "@/lib/format";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/preferences")({
  head: () => ({
    meta: [
      { title: "Order preferences | CampusCircle" },
      { name: "description", content: "Review your order and choose a delivery time before CampusCircle looks for your circle." },
      { property: "og:title", content: "Order preferences | CampusCircle" },
      { property: "og:description", content: "Review your order and choose a delivery time before matching." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PreferencesPage,
});

function PreferencesPage() {
  const { campus, cartRestaurant, cartLines, cartTotal, slot, setSlotId } = useStore();
  const navigate = useNavigate();

  if (!cartRestaurant || cartLines.length === 0) {
    return (
      <EmptyState
        title="Your order is empty"
        text="Pick a restaurant and add some food first."
        action={
          <Button asChild className="rounded-full">
            <Link to="/circles">Browse restaurants</Link>
          </Button>
        }
      />
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <Link
        to="/restaurants/$restaurantId"
        params={{ restaurantId: cartRestaurant.id }}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to menu
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold sm:text-4xl">Order preferences</h1>
      <p className="mt-2 text-muted-foreground">
        Check the details below. Once you submit, we look for compatible orders from your campus.
      </p>

      <form
        className="mt-6 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          void navigate({ to: "/matching" });
        }}
      >
        <section className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-3xl bg-card p-5 shadow-card">
            <GraduationCap className="mt-0.5 size-5 shrink-0 text-primary-deep" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Your campus</p>
              <p className="font-bold">{campus.name}</p>
              <p className="text-sm text-muted-foreground">
                {campus.locality}, {campus.city}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 rounded-3xl bg-card p-5 shadow-card">
            <MapPin className="mt-0.5 size-5 shrink-0 text-primary-deep" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-muted-foreground">Common pickup point (fixed)</p>
              <p className="font-bold">{DELIVERY_POINT}</p>
              <p className="text-sm text-muted-foreground">Every order in a circle arrives here.</p>
            </div>
          </div>
        </section>

        <section className="rounded-3xl bg-card p-5 shadow-card">
          <div className="flex items-center gap-2">
            <Store className="size-5 text-primary-deep" aria-hidden="true" />
            <h2 className="text-lg font-bold">{cartRestaurant.name}</h2>
          </div>
          <div className="mt-3">
            <OrderLines lines={cartLines} />
          </div>
          <div className="mt-3 flex justify-between border-t border-border pt-3 font-bold">
            <span>Food total</span>
            <span className="tabular-nums">{inr(cartTotal)}</span>
          </div>
        </section>

        <fieldset className="rounded-3xl bg-card p-5 shadow-card">
          <legend className="sr-only">Preferred delivery time</legend>
          <div className="flex items-center gap-2" aria-hidden="true">
            <Clock className="size-5 text-primary-deep" />
            <h2 className="text-lg font-bold">Preferred delivery time</h2>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            We match you with orders wanted around the same time.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {timeSlots.map((s) => (
              <label
                key={s.id}
                className={cn(
                  "cursor-pointer rounded-full border border-border bg-card px-5 py-2.5 text-sm font-bold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring",
                  slot.id === s.id && "border-primary bg-primary text-primary-foreground",
                )}
              >
                <input
                  type="radio"
                  name="slot"
                  value={s.id}
                  checked={slot.id === s.id}
                  onChange={() => setSlotId(s.id)}
                  className="sr-only"
                />
                {s.label}
              </label>
            ))}
          </div>
        </fieldset>

        <Button type="submit" size="lg" className="h-14 w-full rounded-full text-base font-bold shadow-lift">
          Submit and find my Campus Circle
        </Button>
      </form>
    </main>
  );
}
