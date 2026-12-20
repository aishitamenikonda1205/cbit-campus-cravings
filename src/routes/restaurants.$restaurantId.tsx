import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ArrowLeft, Clock, MapPin, Star } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { OrderLines } from "@/components/OrderLines";
import { QuantityStepper } from "@/components/QuantityStepper";
import { Button } from "@/components/ui/button";
import { distanceFromGate, getRestaurant } from "@/data/restaurants";
import { inr, km } from "@/lib/format";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/restaurants/$restaurantId")({
  loader: ({ params }) => {
    const restaurant = getRestaurant(params.restaurantId);
    if (!restaurant) throw notFound();
    return { name: restaurant.name, cuisine: restaurant.cuisine };
  },
  head: ({ loaderData }) => {
    const title = loaderData ? `${loaderData.name} menu | CampusCircle` : "Restaurant | CampusCircle";
    const description = loaderData
      ? `Order ${loaderData.cuisine} from ${loaderData.name} and get matched into a Campus Circle.`
      : "Restaurant menu on CampusCircle.";
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(loaderData ? [] : [{ name: "robots", content: "noindex" }]),
      ],
    };
  },
  notFoundComponent: () => (
    <EmptyState
      title="Restaurant not found"
      text="This restaurant isn't available near your campus."
      action={
        <Button asChild className="rounded-full">
          <Link to="/circles">Browse restaurants</Link>
        </Button>
      }
    />
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <EmptyState
      title="This menu didn't load"
      text={error instanceof Error ? error.message : "Please try again."}
      action={
        <Button asChild className="rounded-full">
          <Link to="/circles">Browse restaurants</Link>
        </Button>
      }
    />
  ),
  component: RestaurantPage,
});

function RestaurantPage() {
  const { restaurantId } = Route.useParams();
  const restaurant = getRestaurant(restaurantId);
  const { campus, cart, cartLines, cartCount, cartTotal, cartRestaurant, setQuantity } = useStore();
  if (!restaurant) return null;

  const isCartHere = cart.restaurantId === restaurant.id;
  const otherCart = cartRestaurant && !isCartHere ? cartRestaurant : null;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Link to="/circles" className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All restaurants
      </Link>

      <header className="mt-4 grid overflow-hidden rounded-3xl bg-card shadow-card sm:grid-cols-[220px_1fr]">
        <img
          src={restaurant.image}
          alt={`Food from ${restaurant.name}`}
          className="aspect-[16/9] w-full object-cover sm:aspect-auto sm:h-full"
        />
        <div className="p-5 sm:p-7">
          <h1 className="text-3xl font-extrabold sm:text-4xl">{restaurant.name}</h1>
          <p className="mt-1 text-muted-foreground">{restaurant.cuisine}</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
            <li className="inline-flex items-center gap-1.5">
              <Star className="size-4 fill-primary text-primary" aria-hidden="true" />
              {restaurant.rating.toFixed(1)} rating
            </li>
            <li className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-primary-deep" aria-hidden="true" />
              {restaurant.prepMinutes} min preparation
            </li>
            <li className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-primary-deep" aria-hidden="true" />
              {campus.locality} · {km(distanceFromGate(restaurant, campus))} from {campus.shortName} gate
            </li>
          </ul>
        </div>
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <section aria-labelledby="menu-heading">
          <h2 id="menu-heading" className="text-2xl font-extrabold">
            Menu
          </h2>
          <ul className="mt-4 space-y-4">
            {restaurant.menu.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 rounded-3xl bg-card p-3 shadow-card sm:grid-cols-[128px_minmax(0,1fr)] sm:p-4"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="aspect-square w-full rounded-2xl object-cover"
                />
                <div className="flex min-w-0 flex-col">
                  <div className="flex items-start gap-2">
                    <span
                      className={
                        item.veg
                          ? "mt-1.5 size-3 shrink-0 rounded-sm border-2 border-success bg-success-soft"
                          : "mt-1.5 size-3 shrink-0 rounded-sm border-2 border-destructive bg-card"
                      }
                      role="img"
                      aria-label={item.veg ? "Vegetarian" : "Non-vegetarian"}
                    />
                    <h3 className="text-base font-bold leading-snug sm:text-lg">{item.name}</h3>
                  </div>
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
          <p className="mt-4 text-xs text-muted-foreground">Sample menu and prices for this prototype.</p>
        </section>

        <aside aria-labelledby="cart-heading" className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl bg-card p-5 shadow-card">
            <h2 id="cart-heading" className="text-xl font-extrabold">
              Your order
            </h2>
            {isCartHere && cartLines.length > 0 ? (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  {cartCount} {cartCount === 1 ? "item" : "items"} from {restaurant.name}
                </p>
                <div className="mt-4">
                  <OrderLines lines={cartLines} />
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                  <span className="font-semibold">Order total</span>
                  <span className="font-display text-2xl font-extrabold tabular-nums" data-testid="cart-total">
                    {inr(cartTotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">Delivery charge is added after matching.</p>
                <Button asChild size="lg" className="mt-5 h-12 w-full rounded-full text-base font-bold">
                  <Link to="/preferences">Continue</Link>
                </Button>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                {otherCart
                  ? `You have items from ${otherCart.name}. Adding food here starts a new order.`
                  : "Add food from the menu to start your order."}
              </p>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
