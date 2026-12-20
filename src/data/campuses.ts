import type { LatLng } from "@/lib/geo";

export type Campus = {
  id: string;
  name: string;
  shortName: string;
  locality: string;
  city: string;
  /** Demonstration coordinates for the college main gate. */
  gate: LatLng;
};

export const DELIVERY_POINT = "College Main Gate";

// Demonstration coordinates: approximate, for the prototype map only.
export const campuses: Campus[] = [
  {
    id: "cbit",
    name: "Chaitanya Bharathi Institute of Technology",
    shortName: "CBIT",
    locality: "Gandipet",
    city: "Hyderabad",
    gate: { lat: 17.3919, lng: 78.3193 },
  },
  {
    id: "mgit",
    name: "Mahatma Gandhi Institute of Technology",
    shortName: "MGIT",
    locality: "Kokapet",
    city: "Hyderabad",
    gate: { lat: 17.3936, lng: 78.3312 },
  },
  {
    id: "jntuh",
    name: "JNTUH College of Engineering",
    shortName: "JNTUH",
    locality: "Kukatpally",
    city: "Hyderabad",
    gate: { lat: 17.4933, lng: 78.3915 },
  },
];

export const DEFAULT_CAMPUS_ID = "cbit";

export function getCampus(id: string): Campus {
  const campus = campuses.find((c) => c.id === id) ?? campuses[0];
  if (!campus) throw new Error("No campuses configured");
  return campus;
}
