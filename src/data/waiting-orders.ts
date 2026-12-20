import { campuses } from "@/data/campuses";
import { getRestaurant, restaurantLocation } from "@/data/restaurants";
import type { CircleOrder, OrderLine } from "@/lib/matching";

type Template = {
  key: string;
  studentName: string;
  restaurantId: string;
  minutes: number;
  lines: OrderLine[];
  arrivesDuringWait?: true;
};

// Sample orders from other students, used until the real matching API is connected.
const templates: Template[] = [
  // Around 1:00 PM
  { key: "divya", studentName: "Divya N.", restaurantId: "pizza-hut", minutes: 13 * 60, lines: [{ name: "Veggie Supreme Pan Pizza", qty: 1, price: 349 }] },
  { key: "farhan", studentName: "Farhan A.", restaurantId: "biryani-darbar", minutes: 12 * 60 + 50, lines: [{ name: "Chicken Dum Biryani", qty: 2, price: 279 }] },
  // Around 7:30 PM
  { key: "ananya", studentName: "Ananya R.", restaurantId: "kfc", minutes: 19 * 60 + 25, lines: [{ name: "Zinger Burger", qty: 1, price: 199 }, { name: "Large Fries", qty: 1, price: 119 }] },
  { key: "karthik", studentName: "Karthik V.", restaurantId: "subway", minutes: 19 * 60 + 35, lines: [{ name: "Chicken Tikka Wrap", qty: 1, price: 259 }] },
  { key: "sneha", studentName: "Sneha P.", restaurantId: "pizza-hut", minutes: 19 * 60 + 40, lines: [{ name: "Creamy Corn Pasta", qty: 1, price: 229 }, { name: "Cheesy Garlic Bread", qty: 1, price: 139 }] },
  // Around 8:00 PM
  { key: "meghana", studentName: "Meghana S.", restaurantId: "sugar-rush", minutes: 20 * 60 + 5, lines: [{ name: "Belgian Waffle", qty: 1, price: 159 }, { name: "Cold Coffee", qty: 1, price: 129 }] },
  { key: "arjun", studentName: "Arjun K.", restaurantId: "wok-and-roll", minutes: 19 * 60 + 55, lines: [{ name: "Veg Hakka Noodles", qty: 1, price: 179 }, { name: "Chicken Momos (6)", qty: 1, price: 139 }] },
  // Around 9:30 PM: these only come in during the short matching window
  { key: "nikhil", studentName: "Nikhil T.", restaurantId: "dominos", minutes: 21 * 60 + 35, lines: [{ name: "Farmhouse", qty: 1, price: 329 }], arrivesDuringWait: true },
  { key: "tanvi", studentName: "Tanvi G.", restaurantId: "biryani-darbar", minutes: 21 * 60 + 30, lines: [{ name: "Chicken Dum Biryani", qty: 1, price: 279 }], arrivesDuringWait: true },
];

function build(): CircleOrder[] {
  const orders: CircleOrder[] = [];
  for (const campus of campuses) {
    for (const t of templates) {
      const restaurant = getRestaurant(t.restaurantId);
      if (!restaurant) continue;
      orders.push({
        id: `${campus.id}-${t.key}`,
        studentName: t.studentName,
        campusId: campus.id,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        restaurantLocality: campus.locality,
        restaurantLocation: restaurantLocation(restaurant, campus),
        deliveryMinutes: t.minutes,
        deliveryPoint: "main-gate",
        lines: t.lines,
        ...(t.arrivesDuringWait ? { arrivesDuringWait: true } : {}),
      });
    }
    // A same-campus order from a restaurant in another locality: never matched.
    orders.push({
      id: `${campus.id}-rohit`,
      studentName: "Rohit M.",
      campusId: campus.id,
      restaurantId: "far-burger-house",
      restaurantName: "Burger House",
      restaurantLocality: "Madhapur",
      restaurantLocation: { lat: campus.gate.lat + 0.062, lng: campus.gate.lng + 0.058 },
      deliveryMinutes: 19 * 60 + 30,
      deliveryPoint: "main-gate",
      lines: [{ name: "Classic Burger", qty: 1, price: 179 }],
    });
  }
  return orders;
}

export const waitingOrders: CircleOrder[] = build();
