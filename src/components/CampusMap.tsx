import "leaflet/dist/leaflet.css";

import { useEffect, useRef } from "react";

import type { Campus } from "@/data/campuses";
import type { RestaurantStop } from "@/lib/matching";
import { cn } from "@/lib/utils";

type Props = {
  campus: Campus;
  stops: RestaurantStop[];
  /** Restaurants to emphasise; the rest are shown muted. Omit to emphasise all. */
  highlightIds?: string[];
  /** Draw an illustrative line from each highlighted restaurant to the main gate. */
  showRoutes?: boolean;
  className?: string;
};

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

/** Leaflet + OpenStreetMap map of sample restaurants and the college main gate. */
export function CampusMap({ campus, stops, highlightIds, showRoutes = false, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const stopsKey = stops.map((s) => s.id).join(",");
  const highlightKey = highlightIds?.join(",") ?? "*";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    let cleanup = () => {};

    // Leaflet touches `window` on import, so it is loaded in the browser only.
    void import("leaflet").then((mod) => {
      if (cancelled) return;
      const L = mod.default;
      const map = L.map(el, { scrollWheelZoom: false });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      const gate: [number, number] = [campus.gate.lat, campus.gate.lng];
      const points: [number, number][] = [gate];

      stops.forEach((stop, index) => {
        const highlighted = !highlightIds || highlightIds.includes(stop.id);
        const position: [number, number] = [stop.location.lat, stop.location.lng];
        points.push(position);
        L.marker(position, {
          title: stop.name,
          icon: L.divIcon({
            className: "",
            html: `<div class="cc-pin${highlighted ? "" : " cc-pin-muted"}">${index + 1}</div>`,
            iconSize: [34, 34],
            iconAnchor: [17, 17],
          }),
        })
          .addTo(map)
          .bindPopup(`<strong>${escapeHtml(stop.name)}</strong><br/>Sample location`);
        if (showRoutes && highlighted) {
          L.polyline([position, gate], { color: "#F47738", weight: 3, dashArray: "6 8", opacity: 0.9 }).addTo(map);
        }
      });

      L.marker(gate, {
        title: `${campus.shortName} Main Gate`,
        zIndexOffset: 1000,
        icon: L.divIcon({
          className: "",
          html: '<div class="cc-pin cc-pin-gate">GATE</div>',
          iconSize: [44, 44],
          iconAnchor: [22, 22],
        }),
      })
        .addTo(map)
        .bindPopup(`<strong>${escapeHtml(campus.shortName)} Main Gate</strong><br/>Common delivery point`);

      map.fitBounds(L.latLngBounds(points), { padding: [36, 36], maxZoom: 15 });
      cleanup = () => map.remove();
    });

    return () => {
      cancelled = true;
      cleanup();
    };
    // stops and highlightIds are tracked through their keys.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [campus.id, stopsKey, highlightKey, showRoutes]);

  return (
    <figure className={cn("overflow-hidden rounded-3xl bg-card shadow-card", className)}>
      <div
        ref={ref}
        role="application"
        aria-label={`Map of sample restaurants around ${campus.shortName} main gate`}
        className="isolate z-0 h-72 w-full sm:h-80"
      />
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full bg-foreground" aria-hidden="true" /> College Main Gate
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-full border-2 border-primary bg-card" aria-hidden="true" /> Restaurants
        </span>
        <span>Demonstration coordinates only. This is not live driver tracking.</span>
      </figcaption>
    </figure>
  );
}
