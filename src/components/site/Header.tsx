import { Link } from "@tanstack/react-router";
import { CircleDot, Home, ReceiptText, ShoppingBag, UserRound } from "lucide-react";

import { CampusPicker } from "@/components/site/CampusPicker";
import { Logo } from "@/components/site/Logo";
import { useStore } from "@/lib/store";

const links = [
  { to: "/", label: "Home", icon: Home },
  { to: "/circles", label: "Campus Circles", icon: CircleDot },
  { to: "/orders", label: "My Orders", icon: ReceiptText },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

function CartLink() {
  const { cartCount, cartRestaurant } = useStore();
  if (!cartRestaurant || cartCount === 0) return null;
  return (
    <Link
      to="/restaurants/$restaurantId"
      params={{ restaurantId: cartRestaurant.id }}
      className="inline-flex h-10 items-center gap-2 rounded-full bg-foreground px-4 text-sm font-semibold text-background"
      aria-label={`Cart: ${cartCount} items from ${cartRestaurant.name}`}
    >
      <ShoppingBag className="size-4" aria-hidden="true" />
      {cartCount}
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
        <Link to="/" aria-label="CampusCircle home" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="ml-6 hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.to === "/" }}
              className="rounded-full px-3.5 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "bg-secondary text-secondary-foreground hover:text-secondary-foreground" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <CampusPicker className="max-w-[11.5rem] sm:max-w-none" />
          <CartLink />
        </div>
      </div>
    </header>
  );
}

export function MobileNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-card/95 backdrop-blur-md md:hidden"
    >
      {links.map((l) => (
        <Link
          key={l.to}
          to={l.to}
          activeOptions={{ exact: l.to === "/" }}
          className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold text-muted-foreground"
          activeProps={{ className: "text-primary-deep" }}
        >
          <l.icon className="size-5" aria-hidden="true" />
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <Logo />
        <p>Different Cravings. Different Restaurants. One Campus.</p>
        <p>Prototype with sample data.</p>
      </div>
    </footer>
  );
}
