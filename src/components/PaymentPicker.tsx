import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { paymentMethods, type PaymentMethod } from "@/lib/store";

export function PaymentPicker({
  value,
  onChange,
}: {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}) {
  return (
    <div>
      <h3 className="text-base font-bold">Your payment</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Demo payment: nothing is charged in this prototype.
      </p>
      <RadioGroup
        value={value}
        onValueChange={(v) => {
          const method = paymentMethods.find((m) => m === v);
          if (method) onChange(method);
        }}
        className="mt-3 grid gap-2 sm:grid-cols-3"
      >
        {paymentMethods.map((method) => (
          <Label
            key={method}
            htmlFor={`pay-${method}`}
            className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-border bg-card px-4 py-3 text-sm font-semibold has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent"
          >
            <RadioGroupItem id={`pay-${method}`} value={method} />
            {method}
          </Label>
        ))}
      </RadioGroup>
    </div>
  );
}
