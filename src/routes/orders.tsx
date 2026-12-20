import { createFileRoute, Link } from "@tanstack/react-router";

import { OrderLines } from "@/components/OrderLines";
import { Button } from "@/components/ui/button";
import { DELIVERY_POINT } from "@/data/campuses";
import { inr } from "@/lib/format";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "My Orders | CampusCircle" },
      { name: "description", content: "Your current CampusCircle order and order history." },
      { property: "og:title", content: "My Orders | CampusCircle" },
      { property: "og:description", content: "Your current CampusCircle order and order history." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OrdersPage,
});

function OrdersPage() {
  const { orders, markCollected } = useStore();
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold sm:text-4xl">My Orders</h1>
      <ul className="mt-6 space-y-4">
        {orders.map((o) => (
          <li key={o.id} className="rounded-3xl bg-card p-5 shadow-card">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold">{o.restaurantName}</h2>
                <p className="text-sm text-muted-foreground">
                  {o.id} · {o.slotLabel} · {DELIVERY_POINT}
                </p>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground">
                {o.collected ? "Collected" : "In progress"}
              </span>
            </div>
            <div className="mt-3">
              <OrderLines lines={o.lines} />
            </div>
            <dl className="mt-3 space-y-1 border-t border-border pt-3 text-sm">
              <div className="flex justify-between">
                <dt>
                  {o.circle
                    ? `Campus Circle delivery share (${o.circle.members.length} students)`
                    : "Regular delivery"}
                </dt>
                <dd className="tabular-nums">{inr(o.deliveryFee)}</dd>
              </div>
              <div className="flex justify-between font-bold">
                <dt>Paid by {o.paymentMethod}</dt>
                <dd className="tabular-nums">{inr(o.itemsTotal + o.deliveryFee)}</dd>
              </div>
            </dl>
            {!o.collected && (
              <Button className="mt-4 rounded-full font-bold" onClick={() => markCollected(o.id)}>
                Mark as collected
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Button asChild variant="outline" className="mt-6 rounded-full">
        <Link to="/circles">Order again</Link>
      </Button>
    </main>
  );
}
