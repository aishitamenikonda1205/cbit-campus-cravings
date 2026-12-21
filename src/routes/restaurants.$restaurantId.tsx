
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, Clock, MapPin, Star } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { OrderLines } from "@/components/OrderLines";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Button } from "@/components/ui/button";
import { foodImages } from "@/data/images";
import { distanceFromGate } from "@/data/restaurants";
import { inr, km } from "@/lib/format";
import { useStore } from "@/lib/store";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/restaurants/$restaurantId")({
  loader: async ({ params }) => {
    const { data: restaurant, error } = await supabase
      .from("restaurants")
      .select("*")
      .eq("id", params.restaurantId)
      .eq("is_active", true)
      .single();

    if (error || !restaurant) throw notFound();

    const { data: menu, error: menuError } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .eq("is_available", true)
      .order("name");

    if (menuError) throw new Error(menuError.message);

    return {
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        cuisine: restaurant.description || "Restaurant",
        image: restaurant.image_url || foodImages.pizza,
        menu: (menu ?? []).map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description || "",
          price: Number(item.price),
          image: item.image_url || foodImages.pizza,
        })),
      },
    };
  },

  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.restaurant.name} menu | CampusCircle` : "Restaurant | CampusCircle" },
      { name: "description", content: "Restaurant menu on CampusCircle." },
    ],
  }),

  notFoundComponent: () => (
    <EmptyState
      title="Restaurant not found"
      text="This restaurant isn't available near your campus."
      action={<Button asChild className="rounded-full"><Link to="/circles">Browse restaurants</Link></Button>}
    />
  ),

  errorComponent: ({ error }: ErrorComponentProps) => (
    <EmptyState
      title="This menu didn't load"
      text={error instanceof Error ? error.message : "Please try again."}
      action={<Button asChild className="rounded-full"><Link to="/circles">Browse restaurants</Link></Button>}
    />
  ),

  component: RestaurantPage,
});

function RestaurantPage() {
  const { restaurantId } = Route.useParams();
  const { restaurant } = Route.useLoaderData();
  const { campus, cart, cartLines, cartCount, cartTotal, cartRestaurant, setQuantity } = useStore();

  const isCartHere = cart.restaurantId === restaurantId;
  const otherCart = cartRestaurant && !isCartHere ? cartRestaurant : null;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Link to="/circles" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All restaurants
      </Link>

      <header className="mt-4 grid overflow-hidden rounded-3xl bg-card shadow-card sm:grid-cols-[220px_1fr]">
        <img src={restaurant.image} alt={`Food from ${restaurant.name}`} className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:h-full" />
        <div className="p-5 sm:p-7">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{restaurant.name}</h1>
          <p className="mt-1 text-muted-foreground">{restaurant.cuisine}</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <li className="inline-flex items-center gap-1.5">
              <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
              Sample rating
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-primary-deep" aria-hidden="true" />
              Preparation time varies
            </li>
            <li className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-primary-deep" aria-hidden="true" />
              {campus.locality} · {km(distanceFromGate({
                id: restaurant.id,
                name: restaurant.name,
                cuisine: restaurant.cuisine,
                category: "Pizza",
                rating: 4.2,
                prepMinutes: 20,
                image: restaurant.image,
                popular: true,
                offset: { lat: 0.008, lng: 0.008 },
                menu: [],
              }, campus))} from {campus.shortName} gate
            </li>
          </ul>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <section aria-labelledby="menu-heading">
          <h2 id="menu-heading" className="text-2xl font-extrabold">Menu</h2>
          {restaurant.menu.length === 0 ? (
            <p className="mt-4 text-muted-foreground">No available menu items currently.</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {restaurant.menu.map((item) => (
                <li key={item.id} className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 rounded-3xl bg-card p-3 shadow-card sm:grid-cols-[128px_minmax(0,1fr)] sm:p-4">
                  <img src={item.image} alt={item.name} loading="lazy" className="aspect-square w-full rounded-2xl object-cover" />
                  <div className="flex min-w-0 flex-col">
                    <h3 className="text-base font-bold leading-snug sm:text-lg">{item.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{item.description}</p>
                    <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                      <span className="font-display text-lg font-extrabold tabular-nums">{inr(item.price)}</span>
                      <QuantityStepper
                        itemName={item.name}
                        quantity={isCartHere ? (cart.quantities[item.id] ?? 0) : 0}
                        onChange={(qty) => setQuantity(restaurant.id, item.id, qty)}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside aria-labelledby="cart-heading" className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl bg-card p-5 shadow-card">
            <h2 id="cart-heading" className="text-xl font-extrabold">Your order</h2>
            {isCartHere && cartLines.length > 0 ? (
              <>
                <p className="mt-1 text-sm text-muted-foreground">{cartCount} items from {restaurant.name}</p>
                <div className="mt-4"><OrderLines lines={cartLines} /></div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <span className="font-semibold">Order total</span>
                  <span className="font-display text-2xl font-extrabold tabular-nums">{inr(cartTotal)}</span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Delivery charge is added after matching.</p>
                <Button asChild size="lg" className="mt-5 h-12 w-full rounded-full text-base font-bold">
                  <Link to="/preferences">Continue</Link>
                </Button>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                {otherCart ? `You have items from ${otherCart.name}.` : "Add food from the menu to start your order."}
              </p>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
