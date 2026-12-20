export const trackingSteps = [
  { title: "Order confirmed", detail: "Your order and payment are confirmed." },
  { title: "Restaurants preparing", detail: "Food is being prepared." },
  { title: "Pickup in progress", detail: "Orders are being collected from the restaurants." },
  { title: "On the way to College Main Gate", detail: "All orders picked up and heading to campus." },
  { title: "Arrived at College Main Gate", detail: "Your order is ready to collect at the gate." },
  { title: "Collected", detail: "You have collected your order. Enjoy!" },
] as const;

const PREPARING_AT = 3;
const FIRST_PICKUP_AT = 10;
const PICKUP_GAP = 4;
const TRAVEL_SECONDS = 10;

export type TrackingState = { stage: number; pickedUp: number };

/** Simulated progress of an order, from the seconds since it was confirmed. */
export function trackingState(
  elapsedSeconds: number,
  stops: number,
  collected: boolean,
): TrackingState {
  const lastPickupAt = FIRST_PICKUP_AT + PICKUP_GAP * Math.max(0, stops - 1);
  const arrivedAt = lastPickupAt + TRAVEL_SECONDS;
  const pickedUp =
    elapsedSeconds < FIRST_PICKUP_AT
      ? 0
      : Math.min(stops, Math.floor((elapsedSeconds - FIRST_PICKUP_AT) / PICKUP_GAP) + 1);
  if (collected) return { stage: 5, pickedUp: stops };
  if (elapsedSeconds >= arrivedAt) return { stage: 4, pickedUp: stops };
  if (elapsedSeconds >= lastPickupAt) return { stage: 3, pickedUp: stops };
  if (elapsedSeconds >= FIRST_PICKUP_AT - 2) return { stage: 2, pickedUp };
  if (elapsedSeconds >= PREPARING_AT) return { stage: 1, pickedUp: 0 };
  return { stage: 0, pickedUp: 0 };
}
