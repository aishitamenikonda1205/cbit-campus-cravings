import type { Campus } from "@/data/campuses";
import { foodImages as img } from "@/data/images";
import { distanceKm, type LatLng } from "@/lib/geo";

export const categories = [
  { name: "Pizza", image: img.pizza },
  { name: "Burgers", image: img.burger },
  { name: "Biryani", image: img.biryani },
  { name: "Chinese", image: img.noodles },
  { name: "Sandwiches", image: img.sandwich },
  { name: "Desserts", image: img.sundae },
] as const;

export type Category = (typeof categories)[number]["name"];

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  /** Sample price in rupees. */
  price: number;
  image: string;
  veg: boolean;
};

export type Restaurant = {
  id: string;
  name: string;
  cuisine: string;
  category: Category;
  rating: number;
  prepMinutes: number;
  image: string;
  popular: boolean;
  /** Demonstration position, as an offset in degrees from the campus main gate. */
  offset: { lat: number; lng: number };
  menu: MenuItem[];
};

// Sample restaurants, menus and prices for the prototype.
export const restaurants: Restaurant[] = [
  {
    id: "dominos",
    name: "Domino's",
    cuisine: "Pizza · Sides · Desserts",
    category: "Pizza",
    rating: 4.3,
    prepMinutes: 20,
    image: img.pizza,
    popular: true,
    offset: { lat: 0.0085, lng: 0.0102 },
    menu: [
      { id: "dominos-margherita", name: "Margherita", description: "Classic cheese and tomato on a hand-tossed base.", price: 199, image: img.pizza, veg: true },
      { id: "dominos-farmhouse", name: "Farmhouse", description: "Capsicum, onion, tomato and mushroom with extra cheese.", price: 329, image: img.veggiePizza, veg: true },
      { id: "dominos-pepperoni", name: "Chicken Pepperoni", description: "Loaded with chicken pepperoni and mozzarella.", price: 379, image: img.pepperoni, veg: false },
      { id: "dominos-garlic-bread", name: "Garlic Breadsticks", description: "Baked golden with garlic butter and a cheese dip.", price: 129, image: img.garlicBread, veg: true },
      { id: "dominos-lava-cake", name: "Choco Lava Cake", description: "Warm chocolate cake with a molten centre.", price: 109, image: img.lavaCake, veg: true },
    ],
  },
  {
    id: "kfc",
    name: "KFC",
    cuisine: "Fried Chicken · Burgers",
    category: "Burgers",
    rating: 4.2,
    prepMinutes: 15,
    image: img.friedChicken,
    popular: true,
    offset: { lat: 0.0112, lng: 0.0041 },
    menu: [
      { id: "kfc-zinger", name: "Zinger Burger", description: "Crispy chicken fillet, lettuce and mayo in a sesame bun.", price: 199, image: img.burger, veg: false },
      { id: "kfc-hot-crispy", name: "Hot & Crispy Chicken (2 pc)", description: "Signature spicy fried chicken, crunchy outside and juicy inside.", price: 249, image: img.friedChicken, veg: false },
      { id: "kfc-wings", name: "Hot Wings (6 pc)", description: "Spicy fried wings with a cooling dip.", price: 189, image: img.wings, veg: false },
      { id: "kfc-fries", name: "Large Fries", description: "Crispy salted fries, made to share.", price: 119, image: img.fries, veg: true },
    ],
  },
  {
    id: "subway",
    name: "Subway",
    cuisine: "Subs · Wraps · Salads",
    category: "Sandwiches",
    rating: 4.1,
    prepMinutes: 10,
    image: img.sandwich,
    popular: true,
    offset: { lat: 0.0052, lng: 0.0134 },
    menu: [
      { id: "subway-veggie", name: "Veggie Delite Sub", description: "Fresh vegetables and cheese on freshly baked bread.", price: 219, image: img.sandwich, veg: true },
      { id: "subway-tikka-wrap", name: "Chicken Tikka Wrap", description: "Grilled chicken tikka, crunchy veggies and mint mayo.", price: 259, image: img.wrap, veg: false },
      { id: "subway-salad", name: "Garden Salad Bowl", description: "Lettuce, cucumber, tomato, olives and sweet corn.", price: 199, image: img.salad, veg: true },
      { id: "subway-cookies", name: "Choc Chip Cookies (3)", description: "Soft-baked cookies with dark chocolate chips.", price: 99, image: img.cookies, veg: true },
    ],
  },
  {
    id: "pizza-hut",
    name: "Pizza Hut",
    cuisine: "Pan Pizza · Pasta",
    category: "Pizza",
    rating: 4.0,
    prepMinutes: 25,
    image: img.pepperoni,
    popular: true,
    offset: { lat: 0.0128, lng: 0.0096 },
    menu: [
      { id: "pizzahut-veggie-supreme", name: "Veggie Supreme Pan Pizza", description: "Thick pan base with capsicum, corn, onion and mushroom.", price: 349, image: img.veggiePizza, veg: true },
      { id: "pizzahut-pepperoni", name: "Chicken Pepperoni Pan Pizza", description: "Deep pan pizza with pepperoni and stretchy cheese.", price: 419, image: img.pepperoni, veg: false },
      { id: "pizzahut-pasta", name: "Creamy Corn Pasta", description: "Penne in white sauce with herbs and sweet corn.", price: 229, image: img.pasta, veg: true },
      { id: "pizzahut-garlic-bread", name: "Cheesy Garlic Bread", description: "Garlic bread sticks baked with cheese.", price: 139, image: img.garlicBread, veg: true },
    ],
  },
  {
    id: "biryani-darbar",
    name: "Biryani Darbar",
    cuisine: "Hyderabadi Biryani · Kebabs",
    category: "Biryani",
    rating: 4.5,
    prepMinutes: 25,
    image: img.biryani,
    popular: false,
    offset: { lat: 0.0069, lng: 0.0058 },
    menu: [
      { id: "darbar-chicken-biryani", name: "Chicken Dum Biryani", description: "Slow-cooked Hyderabadi biryani with raita and salan.", price: 279, image: img.biryani, veg: false },
      { id: "darbar-kebab", name: "Chicken Seekh Kebab", description: "Char-grilled kebabs with onion and mint chutney.", price: 229, image: img.kebab, veg: false },
      { id: "darbar-gulab-jamun", name: "Gulab Jamun (2)", description: "Soft milk dumplings in warm sugar syrup.", price: 89, image: img.gulabJamun, veg: true },
    ],
  },
  {
    id: "wok-and-roll",
    name: "Wok & Roll",
    cuisine: "Indo-Chinese · Momos",
    category: "Chinese",
    rating: 4.2,
    prepMinutes: 15,
    image: img.noodles,
    popular: false,
    offset: { lat: 0.0101, lng: 0.0149 },
    menu: [
      { id: "wok-noodles", name: "Veg Hakka Noodles", description: "Wok-tossed noodles with crunchy vegetables.", price: 179, image: img.noodles, veg: true },
      { id: "wok-manchurian", name: "Veg Manchurian", description: "Vegetable dumplings in a glossy soy-garlic sauce.", price: 189, image: img.manchurian, veg: true },
      { id: "wok-fried-rice", name: "Veg Fried Rice", description: "Fragrant rice tossed with carrots, beans and spring onion.", price: 169, image: img.friedRice, veg: true },
      { id: "wok-spring-rolls", name: "Spring Rolls (4)", description: "Crispy rolls with a sweet chilli dip.", price: 129, image: img.springRolls, veg: true },
      { id: "wok-momos", name: "Chicken Momos (6)", description: "Steamed dumplings with fiery red chutney.", price: 139, image: img.momos, veg: false },
    ],
  },
  {
    id: "sugar-rush",
    name: "Sugar Rush",
    cuisine: "Desserts · Shakes",
    category: "Desserts",
    rating: 4.4,
    prepMinutes: 10,
    image: img.sundae,
    popular: false,
    offset: { lat: 0.0043, lng: 0.0081 },
    menu: [
      { id: "sugar-sundae", name: "Brownie Sundae", description: "Warm brownie, vanilla ice cream and chocolate sauce.", price: 169, image: img.sundae, veg: true },
      { id: "sugar-cheesecake", name: "Blueberry Cheesecake", description: "Creamy baked cheesecake with blueberry compote.", price: 189, image: img.cheesecake, veg: true },
      { id: "sugar-waffle", name: "Belgian Waffle", description: "Crisp waffle with banana, chocolate and ice cream.", price: 159, image: img.waffle, veg: true },
      { id: "sugar-cold-coffee", name: "Cold Coffee", description: "Thick iced coffee with a swirl of chocolate.", price: 129, image: img.coldCoffee, veg: true },
    ],
  },
];

export function getRestaurant(id: string): Restaurant | undefined {
  return restaurants.find((r) => r.id === id);
}

/** Demonstration location of a restaurant near the given campus. */
export function restaurantLocation(restaurant: Restaurant, campus: Campus): LatLng {
  return {
    lat: campus.gate.lat + restaurant.offset.lat,
    lng: campus.gate.lng + restaurant.offset.lng,
  };
}

export function distanceFromGate(restaurant: Restaurant, campus: Campus): number {
  return distanceKm(restaurantLocation(restaurant, campus), campus.gate);
}
