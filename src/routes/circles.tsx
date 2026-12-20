import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, GraduationCap, MapPin, Route as RouteIcon, Sparkles, Users } from "lucide-react";

import { CampusMap } from "@/components/CampusMap";
import { RestaurantCard } from "@/components/RestaurantCard";
import { DELIVERY_POINT } from "@/data/campuses";
import { categories, restaurantLocation, restaurants } from "@/data/restaurants";
import { TIME_TOLERANCE_MINUTES } from "@/lib/matching";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/circles")({
  validateSearch: (search: Record<string, unknown>): { category?: string } => {
    const category = search["category"];
    return typeof category === "string" ? { category } : {};
  },
  head: () => ({
    meta: [
      { title: "Campus Circles: Order from nearby restaurants | CampusCircle" },
      {
        name: "description",
        content:
          "Browse restaurants near your campus. Your order is matched automatically with other students and delivered to the College Main Gate.",
      },
      { property: "og:title", content: "Campus Circles | CampusCircle" },
      {
        property: "og:description",
        content: "Pick a restaurant near your campus and let CampusCircle find your circle.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CirclesPage,
});

const chip =
  "rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground";
const chipActive = "border-primary bg-primary text-primary-foreground hover:text-primary-foreground";

function CirclesPage() {
  const { campus } = useStore();
  const { category } = Route.useSearch();
  const active = categories.find((c) => c.name === category)?.name;
  const shown = active ? restaurants.filter((r) => r.category === active) : restaurants;
  const stops = restaurants.map((r) => ({
    id: r.id,
    name: r.name,
    location: restaurantLocation(r, campus),
  }));

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <section className="rounded-3xl bg-card p-6 shadow-card sm:p-8">
          <p className="text-sm font-bold text-primary-deep">Campus Circles</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{campus.name}</h1>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl bg-muted p-4">
              <GraduationCap className="mt-0.5 size-5 shrink-0 text-primary-deep" aria-hidden="true" />
              <div>
                <dt className="text-xs font-semibold text-muted-foreground">College locality</dt>
                <dd className="font-bold">
                  {campus.locality}, {campus.city}
                </dd>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-secondary p-4 text-secondary-foreground">
              <MapPin className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div>
                <dt className="text-xs font-semibold">Fixed delivery point</dt>
                <dd className="font-bold">{DELIVERY_POINT}</dd>
              </div>
            </div>
          </dl>
          <h2 className="mt-7 flex items-center gap-2 text-lg font-bold">
            <Sparkles className="size-5 text-primary-deep" aria-hidden="true" />
            Automatic order matching
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Just order your own food. You never create a group or invite anyone. CampusCircle looks
            for other {campus.shortName} students whose orders fit with yours.
          </p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-start gap-2.5">
              <Users className="mt-0.5 size-4 shrink-0 text-primary-deep" aria-hidden="true" />
              Same campus, any restaurant in {campus.locality}.
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary-deep" aria-hidden="true" />
              Delivery times within {TIME_TOLERANCE_MINUTES} minutes of each other.
            </li>
            <li className="flex items-start gap-2.5">
              <RouteIcon className="mt-0.5 size-4 shrink-0 text-primary-deep" aria-hidden="true" />
              One pickup route, one delivery to the main gate, one shared charge.
            </li>
          </ul>
          <a
            href="#restaurants"
            className="mt-6 inline-flex h-12 items-center rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground shadow-card"
          >
            Browse nearby restaurants
          </a>
        </section>
        <CampusMap campus={campus} stops={stops} showRoutes className="self-start" />
      </div>

      <section id="restaurants" aria-labelledby="restaurants-heading" className="scroll-mt-24 pt-12">
        <h2 id="restaurants-heading" className="text-3xl font-extrabold">
          Restaurants near {campus.shortName}
        </h2>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by food category">
          <Link to="/circles" search={{}} hash="restaurants" className={cn(chip, !active && chipActive)}>
            All
          </Link>
          {categories.map((c) => (
            <Link
              key={c.name}
              to="/circles"
              search={{ category: c.name }}
              hash="restaurants"
              className={cn(chip, active === c.name && chipActive)}
            >
              {c.name}
            </Link>
          ))}
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r) => (
            <RestaurantCard key={r.id} restaurant={r} campus={campus} />
          ))}
        </div>
      </section>
    </main>
  );
}
