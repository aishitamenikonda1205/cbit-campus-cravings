
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, MapPin, Route as RouteIcon, ShoppingBag, Users } from "lucide-react";

import { RestaurantCard } from "@/components/RestaurantCard";
import { CampusPicker } from "@/components/site/CampusPicker";
import { Button } from "@/components/ui/button";
import { DELIVERY_POINT } from "@/data/campuses";
import { foodImages } from "@/data/images";
import { categories, type Restaurant } from "@/data/restaurants";
import { inr } from "@/lib/format";
import { circlePricing } from "@/lib/matching";
import { useStore } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CampusCircle: Smart Campus Food Delivery" },
      {
        name: "description",
        content: "Order from different restaurants near your college. CampusCircle matches compatible orders automatically.",
      },
    ],
  }),
  component: Index,
});

const steps = [
  { icon: ShoppingBag, title: "Order what you crave", text: "Pick any nearby restaurant and add your food." },
  { icon: Users, title: "We find your circle", text: "CampusCircle checks for students from your campus ordering nearby." },
  { icon: RouteIcon, title: "One coordinated delivery", text: "Compatible orders are picked up on one route, and the delivery charge is split." },
  { icon: MapPin, title: "Collect at the main gate", text: "Every order arrives together at the College Main Gate." },
];

function Index() {
  const { campus } = useStore();
  const example = circlePricing(4, 4);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadRestaurants() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("restaurants")
        .select("*")
        .eq("is_active", true)
        .order("name");

      if (error) {
        setError(error.message);
        setLoading(false);
        return;
      }

      const mapped: Restaurant[] = (data ?? []).map((r) => ({
        id: r.id,
        name: r.name,
        cuisine: r.description || "Restaurant",
        category: "Pizza",
        rating: 4.2,
        prepMinutes: 20,
        image: r.image_url || foodImages.pizza,
        popular: true,
        offset: { lat: 0.008, lng: 0.008 },
        menu: [],
      }));

      setRestaurants(mapped);
      setLoading(false);
    }

    loadRestaurants();
  }, []);

  return (
    <main>
      <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pb-10 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-16">
        <div>
          <p className="inline-flex rounded-full bg-secondary px-3.5 py-1.5 text-sm font-bold text-secondary-foreground">
            Different Cravings. Different Restaurants. One Campus.
          </p>
          <h1 className="mt-5 text-5xl font-extrabold leading-[1.02] sm:text-6xl lg:text-7xl">
            Your Campus. Your Cravings. <span className="text-primary-deep">One Circle.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground">
            Order from any restaurant near your college. CampusCircle automatically matches you with
            other students ordering nearby, sends one delivery to the main gate, and splits the
            delivery charge between you.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="h-14 rounded-full px-8 text-base font-bold shadow-lift">
              <Link to="/circles">
                Explore Campus Circles
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <label htmlFor="hero-campus" className="text-sm font-semibold text-muted-foreground">
                Your campus
              </label>
              <CampusPicker id="hero-campus" className="h-12" />
            </div>
          </div>
          <p className="mt-4 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="size-4 text-primary-deep" aria-hidden="true" />
            Delivering to {campus.shortName} {DELIVERY_POINT}, {campus.locality}, {campus.city}
          </p>
        </div>
        <div className="relative">
          <img src={foodImages.hero} alt="A shared spread of food" width={1400} height={1050}
            fetchPriority="high" className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-lift" />
          <div className="absolute -bottom-5 left-4 rounded-2xl bg-card px-4 py-3 shadow-lift sm:left-6">
            <p className="text-xs font-semibold text-muted-foreground">4 students, 4 restaurants</p>
            <p className="font-display text-lg font-extrabold">
              {inr(example.sharePerStudent)} delivery each{" "}
              <span className="text-sm font-bold text-muted-foreground line-through">{inr(example.individualFee)}</span>
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="categories-heading" className="mx-auto w-full max-w-6xl px-4 pt-14 sm:px-6">
        <h2 id="categories-heading" className="text-3xl font-extrabold">What are you craving?</h2>
        <ul className="mt-6 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
          {categories.map((c) => (
            <li key={c.name}>
              <Link to="/circles" search={{ category: c.name }}
                className="group flex flex-col items-center gap-3 rounded-3xl bg-card p-3 text-center shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:p-4">
                <img src={c.image} alt="" loading="lazy"
                  className="aspect-square w-full rounded-2xl object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="text-sm font-bold sm:text-base">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="popular-heading" className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="popular-heading" className="text-3xl font-extrabold">Popular near {campus.shortName}</h2>
            <p className="mt-1 text-muted-foreground">Restaurants available in CampusCircle.</p>
          </div>
          <Link to="/circles" className="hidden shrink-0 text-sm font-bold text-primary-deep hover:underline sm:block">
            See all restaurants
          </Link>
        </div>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {loading && <p>Loading restaurants...</p>}
          {error && <p className="text-destructive">Could not load restaurants: {error}</p>}
          {!loading && !error && restaurants.length === 0 && <p>No active restaurants found.</p>}
          {restaurants.slice(0, 4).map((r) => (
            <RestaurantCard key={r.id} restaurant={r} campus={campus} />
          ))}
        </div>
      </section>

      <section aria-labelledby="how-heading" className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6">
        <h2 id="how-heading" className="text-3xl font-extrabold">How CampusCircle Works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, index) => (
            <li key={s.title} className="rounded-3xl bg-card p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
                  <s.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-display text-3xl font-extrabold text-border">{index + 1}</span>
              </div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pt-16 sm:px-6">
        <div className="grid items-center gap-6 rounded-[2rem] bg-foreground p-7 text-background sm:p-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="text-3xl font-extrabold sm:text-4xl">Split the delivery, not the menu.</h2>
            <p className="mt-3 max-w-lg text-background/75">
              Alone, delivery costs {inr(example.individualFee)}. When four students order together,
              each pays {inr(example.sharePerStudent)}.
            </p>
          </div>
          <div className="lg:justify-self-end">
            <Button asChild size="lg" className="h-14 rounded-full px-8 text-base font-bold">
              <Link to="/circles">
                Explore Campus Circles
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

          
