import { createFileRoute } from "@tanstack/react-router";

import { CampusPicker } from "@/components/site/CampusPicker";
import { DELIVERY_POINT } from "@/data/campuses";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Profile | CampusCircle" },
      { name: "description", content: "Your student profile and campus information on CampusCircle." },
      { property: "og:title", content: "Profile | CampusCircle" },
      { property: "og:description", content: "Your student profile and campus information." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { profile, campus, orders } = useStore();
  const rows = [
    ["Email", profile.email],
    ["Phone", profile.phone],
    ["Roll number", profile.rollNumber],
    ["Course", profile.course],
  ] as const;
  return (
    <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Profile</h1>
      <section className="rounded-3xl bg-card p-5 shadow-card">
        <h2 className="text-xl font-bold">{profile.name}</h2>
        <p className="text-sm text-muted-foreground">Sample student profile · {orders.length} orders</p>
        <dl className="mt-4 space-y-2 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="rounded-3xl bg-card p-5 shadow-card">
        <h2 className="text-xl font-bold">Campus</h2>
        <p className="mt-1 font-semibold">{campus.name}</p>
        <p className="text-sm text-muted-foreground">
          {campus.locality}, {campus.city} · Delivery point: {DELIVERY_POINT}
        </p>
        <CampusPicker className="mt-4" />
      </section>
    </main>
  );
}
