import { MapPin } from "lucide-react";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { campuses } from "@/data/campuses";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export function CampusPicker({ className, id }: { className?: string; id?: string }) {
  const { campus, setCampusId } = useStore();
  return (
    <Select value={campus.id} onValueChange={setCampusId}>
      <SelectTrigger
        {...(id ? { id } : {})}
        aria-label="Select your campus"
        className={cn("h-10 gap-2 rounded-full border-border bg-card px-4 font-semibold", className)}
      >
        <MapPin className="size-4 shrink-0 text-primary-deep" aria-hidden="true" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {campuses.map((c) => (
          <SelectItem key={c.id} value={c.id}>
            {c.shortName}, {c.locality}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
