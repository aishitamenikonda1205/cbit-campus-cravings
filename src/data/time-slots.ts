export type TimeSlot = { id: string; label: string; minutes: number };

// Preferred delivery times offered in the prototype (minutes after midnight).
export const timeSlots: TimeSlot[] = [
  { id: "1300", label: "1:00 PM", minutes: 13 * 60 },
  { id: "1930", label: "7:30 PM", minutes: 19 * 60 + 30 },
  { id: "2000", label: "8:00 PM", minutes: 20 * 60 },
  { id: "2130", label: "9:30 PM", minutes: 21 * 60 + 30 },
  { id: "2230", label: "10:30 PM", minutes: 22 * 60 + 30 },
];

export const DEFAULT_SLOT_ID = "1930";

export function getSlot(id: string): TimeSlot {
  const slot = timeSlots.find((s) => s.id === id) ?? timeSlots[0];
  if (!slot) throw new Error("No time slots configured");
  return slot;
}
