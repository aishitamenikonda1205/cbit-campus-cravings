import { Link } from "@tanstack/react-router";
import { Clock, MapPin, Star } from "lucide-react";

import type { Campus } from "@/data/campuses";
import { distanceFromGate, type Restaurant } from "@/data/restaurants";
import { km } from "@/lib/format";

export function RestaurantCard({ restaurant, campus }: { restaurant: Restaurant; campus: Campus }) {
  return (
    <Link
      to="/restaurants/$restaurantId"
      params={{ restaurantId: restaurant.id }}
      className="group flex flex-col overflow-hidden rounded-3xl bg-card shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={restaurant.image}
          alt={`Food from ${restaurant.name}`}
          loading="lazy"
          className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-card px-2.5 py-1 text-xs font-bold shadow-card">
          <Star className="size-3.5 fill-primary text-primary" aria-hidden="true" />
          {restaurant.rating.toFixed(1)}
          <span className="sr-only"> rating</span>
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="text-lg font-bold leading-tight">{restaurant.name}</h3>
        <p className="text-sm text-muted-foreground">{restaurant.cuisine}</p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs font-semibold text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-3.5" aria-hidden="true" />
            {restaurant.prepMinutes} min prep
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" aria-hidden="true" />
            {campus.locality} · {km(distanceFromGate(restaurant, campus))}
          </span>
        </div>
      </div>
    </Link>
  );
}
