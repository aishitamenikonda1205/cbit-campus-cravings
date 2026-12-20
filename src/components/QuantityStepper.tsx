import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function QuantityStepper({
  itemName,
  quantity,
  onChange,
}: {
  itemName: string;
  quantity: number;
  onChange: (quantity: number) => void;
}) {
  if (quantity === 0) {
    return (
      <Button
        size="sm"
        className="rounded-full px-5 font-bold"
        onClick={() => onChange(1)}
        aria-label={`Add ${itemName} to cart`}
      >
        Add
      </Button>
    );
  }
  return (
    <div className="inline-flex items-center gap-1 rounded-full bg-secondary p-1">
      <Button
        size="icon"
        variant="ghost"
        className="size-7 rounded-full"
        onClick={() => onChange(quantity - 1)}
        aria-label={`Decrease ${itemName}`}
      >
        <Minus className="size-3.5" />
      </Button>
      <span className="min-w-5 text-center text-sm font-bold tabular-nums" aria-label={`${quantity} in cart`}>
        {quantity}
      </span>
      <Button
        size="icon"
        variant="ghost"
        className="size-7 rounded-full"
        onClick={() => onChange(quantity + 1)}
        aria-label={`Increase ${itemName}`}
      >
        <Plus className="size-3.5" />
      </Button>
    </div>
  );
}
