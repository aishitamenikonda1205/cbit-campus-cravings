import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

import { DEFAULT_CAMPUS_ID, getCampus, type Campus } from "@/data/campuses";
import { getRestaurant, restaurantLocation, type Restaurant } from "@/data/restaurants";
import { DEFAULT_SLOT_ID, getSlot, type TimeSlot } from "@/data/time-slots";
import {
  INDIVIDUAL_DELIVERY_FEE,
  type CircleOrder,
  type MatchOutcome,
  type OrderLine,
  type RestaurantStop,
} from "@/lib/matching";

export type PaymentMethod = "UPI" | "Card" | "Campus wallet";
export const paymentMethods: PaymentMethod[] = ["UPI", "Card", "Campus wallet"];

export type Profile = {
  name: string;
  email: string;
  phone: string;
  rollNumber: string;
  course: string;
};

export type CircleMember = {
  name: string;
  isYou: boolean;
  restaurantName: string;
  lines: OrderLine[];
};

export type Order = {
  id: string;
  placedAt: number;
  campusId: string;
  restaurantId: string;
  restaurantName: string;
  lines: OrderLine[];
  itemsTotal: number;
  deliveryFee: number;
  deliveryType: "circle" | "regular";
  slotLabel: string;
  paymentMethod: PaymentMethod;
  collected: boolean;
  /** Every restaurant on the pickup run (just one for regular delivery). */
  stops: RestaurantStop[];
  circle: null | { members: CircleMember[]; circleTotal: number; savedPerStudent: number };
};

type Cart = { restaurantId: string | null; quantities: Record<string, number> };

export type CartLine = OrderLine & { itemId: string };

type Store = {
  campus: Campus;
  setCampusId: (id: string) => void;
  cart: Cart;
  cartRestaurant: Restaurant | undefined;
  cartLines: CartLine[];
  cartCount: number;
  cartTotal: number;
  setQuantity: (restaurantId: string, itemId: string, qty: number) => void;
  slot: TimeSlot;
  setSlotId: (id: string) => void;
  /** The student's own order in the shape the matching service expects. */
  studentOrder: CircleOrder | null;
  profile: Profile;
  setProfile: (profile: Profile) => void;
  orders: Order[];
  placeOrder: (input: { outcome: MatchOutcome | null; paymentMethod: PaymentMethod }) => string | null;
  markCollected: (orderId: string) => void;
};

const StoreContext = createContext<Store | null>(null);

// Sample order history shown before the student places their first order.
const sampleHistory: Order[] = [
  {
    id: "CC-1042",
    placedAt: Date.UTC(2026, 11, 17, 14, 5),
    campusId: "cbit",
    restaurantId: "biryani-darbar",
    restaurantName: "Biryani Darbar",
    lines: [{ name: "Chicken Dum Biryani", qty: 1, price: 279 }],
    itemsTotal: 279,
    deliveryFee: 20,
    deliveryType: "circle",
    slotLabel: "7:30 PM",
    paymentMethod: "UPI",
    collected: true,
    stops: [],
    circle: {
      circleTotal: 80,
      savedPerStudent: 20,
      members: [
        { name: "You", isYou: true, restaurantName: "Biryani Darbar", lines: [{ name: "Chicken Dum Biryani", qty: 1, price: 279 }] },
        { name: "Ananya R.", isYou: false, restaurantName: "KFC", lines: [{ name: "Zinger Burger", qty: 1, price: 199 }] },
        { name: "Karthik V.", isYou: false, restaurantName: "Subway", lines: [{ name: "Chicken Tikka Wrap", qty: 1, price: 259 }] },
        { name: "Sneha P.", isYou: false, restaurantName: "Pizza Hut", lines: [{ name: "Creamy Corn Pasta", qty: 1, price: 229 }] },
      ],
    },
  },
  {
    id: "CC-1041",
    placedAt: Date.UTC(2026, 11, 12, 7, 40),
    campusId: "cbit",
    restaurantId: "subway",
    restaurantName: "Subway",
    lines: [
      { name: "Veggie Delite Sub", qty: 1, price: 219 },
      { name: "Choc Chip Cookies (3)", qty: 1, price: 99 },
    ],
    itemsTotal: 318,
    deliveryFee: 40,
    deliveryType: "regular",
    slotLabel: "1:00 PM",
    paymentMethod: "Card",
    collected: true,
    stops: [],
    circle: null,
  },
];

const defaultProfile: Profile = {
  name: "Riya Sharma",
  email: "riya.sharma@example.com",
  phone: "+91 98765 43210",
  rollNumber: "1601-23-733-045",
  course: "B.E. Computer Science, 3rd year",
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [campusId, setCampusId] = useState(DEFAULT_CAMPUS_ID);
  const [cart, setCart] = useState<Cart>({ restaurantId: null, quantities: {} });
  const [slotId, setSlotId] = useState(DEFAULT_SLOT_ID);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [orders, setOrders] = useState<Order[]>(sampleHistory);
  const nextOrderNumber = useRef(1043);

  const campus = getCampus(campusId);
  const slot = getSlot(slotId);
  const cartRestaurant = cart.restaurantId ? getRestaurant(cart.restaurantId) : undefined;

  const cartLines = useMemo<CartLine[]>(() => {
    if (!cartRestaurant) return [];
    return cartRestaurant.menu.flatMap((item) => {
      const qty = cart.quantities[item.id] ?? 0;
      return qty > 0 ? [{ itemId: item.id, name: item.name, qty, price: item.price }] : [];
    });
  }, [cart.quantities, cartRestaurant]);

  const cartCount = cartLines.reduce((sum, l) => sum + l.qty, 0);
  const cartTotal = cartLines.reduce((sum, l) => sum + l.qty * l.price, 0);

  // One restaurant per order: adding from another restaurant starts a new cart.
  const setQuantity = useCallback((restaurantId: string, itemId: string, qty: number) => {
    setCart((prev) => {
      const base = prev.restaurantId === restaurantId ? prev.quantities : {};
      const quantities = { ...base };
      if (qty > 0) quantities[itemId] = qty;
      else delete quantities[itemId];
      const empty = Object.keys(quantities).length === 0;
      return { restaurantId: empty ? null : restaurantId, quantities };
    });
  }, []);

  const studentOrder = useMemo<CircleOrder | null>(() => {
    if (!cartRestaurant || cartLines.length === 0) return null;
    return {
      id: "your-order",
      studentName: "You",
      campusId: campus.id,
      restaurantId: cartRestaurant.id,
      restaurantName: cartRestaurant.name,
      restaurantLocality: campus.locality,
      restaurantLocation: restaurantLocation(cartRestaurant, campus),
      deliveryMinutes: slot.minutes,
      deliveryPoint: "main-gate",
      lines: cartLines.map(({ name, qty, price }) => ({ name, qty, price })),
    };
  }, [campus, cartLines, cartRestaurant, slot.minutes]);

  const placeOrder = useCallback<Store["placeOrder"]>(
    ({ outcome, paymentMethod }) => {
      if (!studentOrder) return null;
      const id = `CC-${nextOrderNumber.current}`;
      nextOrderNumber.current += 1;
      const matched = outcome?.status === "matched" ? outcome : null;
      const order: Order = {
        id,
        placedAt: Date.now(),
        campusId: studentOrder.campusId,
        restaurantId: studentOrder.restaurantId,
        restaurantName: studentOrder.restaurantName,
        lines: studentOrder.lines,
        itemsTotal: studentOrder.lines.reduce((sum, l) => sum + l.qty * l.price, 0),
        deliveryFee: matched ? matched.pricing.sharePerStudent : INDIVIDUAL_DELIVERY_FEE,
        deliveryType: matched ? "circle" : "regular",
        slotLabel: slot.label,
        paymentMethod,
        collected: false,
        stops: matched
          ? matched.restaurants
          : [
              {
                id: studentOrder.restaurantId,
                name: studentOrder.restaurantName,
                location: studentOrder.restaurantLocation,
              },
            ],
        circle: matched
          ? {
              circleTotal: matched.pricing.circleTotal,
              savedPerStudent: matched.pricing.savedPerStudent,
              members: matched.members.map((m, index) => ({
                name: m.studentName,
                isYou: index === 0,
                restaurantName: m.restaurantName,
                lines: m.lines,
              })),
            }
          : null,
      };
      setOrders((prev) => [order, ...prev]);
      setCart({ restaurantId: null, quantities: {} });
      return id;
    },
    [slot.label, studentOrder],
  );

  const markCollected = useCallback((orderId: string) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, collected: true } : o)));
  }, []);

  const value: Store = {
    campus,
    setCampusId,
    cart,
    cartRestaurant,
    cartLines,
    cartCount,
    cartTotal,
    setQuantity,
    slot,
    setSlotId,
    studentOrder,
    profile,
    setProfile,
    orders,
    placeOrder,
    markCollected,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore must be used inside StoreProvider");
  return store;
}
