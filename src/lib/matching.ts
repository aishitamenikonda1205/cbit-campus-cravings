import { distanceKm, type LatLng } from "@/lib/geo";

/** Delivery charge a student pays when ordering alone. */
export const INDIVIDUAL_DELIVERY_FEE = 40;
/** Coordinated delivery: base charge for the trip to the main gate... */
export const CIRCLE_BASE_FEE = 50;
/** ...plus this much for every restaurant stop after the first. */
export const CIRCLE_EXTRA_STOP_FEE = 10;
export const TIME_TOLERANCE_MINUTES = 15;
export const MAX_CIRCLE_SIZE = 4;
export const MAX_ROUTE_KM = 6;

export type OrderLine = { name: string; qty: number; price: number };

export type CircleOrder = {
  id: string;
  studentName: string;
  campusId: string;
  restaurantId: string;
  restaurantName: string;
  restaurantLocality: string;
  restaurantLocation: LatLng;
  /** Preferred delivery time, minutes after midnight. */
  deliveryMinutes: number;
  deliveryPoint: "main-gate";
  lines: OrderLine[];
  /** Demo only: this order is placed while the student waits in the matching window. */
  arrivesDuringWait?: boolean;
};

export type MatchCampus = { id: string; locality: string; gate: LatLng };

export type RestaurantStop = { id: string; name: string; location: LatLng };

export type CirclePricing = {
  members: number;
  stops: number;
  individualFee: number;
  circleTotal: number;
  sharePerStudent: number;
  savedPerStudent: number;
};

/** How many waiting orders are still compatible after each of the five checks. */
export type MatchChecks = {
  sameCampus: number;
  sameLocality: number;
  compatibleTime: number;
  feasibleRoute: number;
  sameGate: number;
};

export type MatchOutcome =
  | {
      status: "matched";
      /** The student's own order first, then the matched orders. */
      members: CircleOrder[];
      restaurants: RestaurantStop[];
      routeKm: number;
      pricing: CirclePricing;
      checks: MatchChecks;
    }
  | { status: "none"; checks: MatchChecks };

export function circlePricing(members: number, stops: number): CirclePricing {
  const circleTotal = CIRCLE_BASE_FEE + CIRCLE_EXTRA_STOP_FEE * Math.max(0, stops - 1);
  const sharePerStudent = Math.ceil(circleTotal / members);
  return {
    members,
    stops,
    individualFee: INDIVIDUAL_DELIVERY_FEE,
    circleTotal,
    sharePerStudent,
    savedPerStudent: INDIVIDUAL_DELIVERY_FEE - sharePerStudent,
  };
}

/** Length of one pickup run: farthest restaurant first, nearest next each time, ending at the gate. */
export function pickupRouteKm(stops: LatLng[], gate: LatLng): number {
  if (stops.length === 0) return 0;
  const remaining = [...stops].sort((a, b) => distanceKm(b, gate) - distanceKm(a, gate));
  let current = remaining.shift();
  let total = 0;
  while (current) {
    const from = current;
    remaining.sort((a, b) => distanceKm(a, from) - distanceKm(b, from));
    const next = remaining.shift();
    total += distanceKm(from, next ?? gate);
    current = next;
  }
  return total;
}

function uniqueStops(orders: CircleOrder[]): RestaurantStop[] {
  const seen = new Map<string, RestaurantStop>();
  for (const o of orders) {
    if (!seen.has(o.restaurantId)) {
      seen.set(o.restaurantId, {
        id: o.restaurantId,
        name: o.restaurantName,
        location: o.restaurantLocation,
      });
    }
  }
  return [...seen.values()];
}

/**
 * Matches a student's order with other waiting orders. No groups, no invitations:
 * the five checks below decide automatically who ends up in the same Campus Circle.
 */
export function findCampusCircle(
  order: CircleOrder,
  waitingOrders: CircleOrder[],
  campus: MatchCampus,
): MatchOutcome {
  // 1. Same campus.
  const sameCampus = waitingOrders.filter((o) => o.id !== order.id && o.campusId === campus.id);
  // 2. Restaurants in the campus locality.
  const sameLocality = sameCampus.filter((o) => o.restaurantLocality === campus.locality);
  // 3. Compatible delivery times.
  const compatibleTime = sameLocality
    .filter(
      (o) => Math.abs(o.deliveryMinutes - order.deliveryMinutes) <= TIME_TOLERANCE_MINUTES,
    )
    .sort(
      (a, b) =>
        Math.abs(a.deliveryMinutes - order.deliveryMinutes) -
        Math.abs(b.deliveryMinutes - order.deliveryMinutes),
    );
  // 4. One feasible pickup route covering every restaurant.
  const members: CircleOrder[] = [order];
  for (const candidate of compatibleTime) {
    if (members.length >= MAX_CIRCLE_SIZE) break;
    const stops = uniqueStops([...members, candidate]).map((s) => s.location);
    if (pickupRouteKm(stops, campus.gate) <= MAX_ROUTE_KM) members.push(candidate);
  }
  const feasibleRoute = members.length - 1;
  // 5. Everything is delivered to the same college main gate.
  const atGate = members.filter((o) => o.deliveryPoint === "main-gate");
  const sameGate = atGate.length - 1;

  const checks: MatchChecks = {
    sameCampus: sameCampus.length,
    sameLocality: sameLocality.length,
    compatibleTime: compatibleTime.length,
    feasibleRoute,
    sameGate,
  };

  if (atGate.length < 2) return { status: "none", checks };

  const restaurants = uniqueStops(atGate);
  return {
    status: "matched",
    members: atGate,
    restaurants,
    routeKm: pickupRouteKm(
      restaurants.map((r) => r.location),
      campus.gate,
    ),
    pricing: circlePricing(atGate.length, restaurants.length),
    checks,
  };
}
