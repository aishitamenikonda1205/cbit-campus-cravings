
import type { LatLng } from "@/lib/geo";

export type Campus = {
  id: string;
  supabaseId: string;
  name: string;
  shortName: string;
  locality: string;
  city: string;
  gate: LatLng;
};

export const DELIVERY_POINT = "College Main Gate";

export const campuses: Campus[] = [
  {
    id: "cbit",
    supabaseId: "a98770f8-c1bc-4185-a43c-061d40a46f5f",
    name: "Chaitanya Bharathi Institute of Technology",
    shortName: "CBIT",
    locality: "Gandipet",
    city: "Hyderabad",
    gate: { lat: 17.3919, lng: 78.3193 },
  },
  {
    id: "iiit",
    supabaseId: "f12ce1ce-393a-4087-aee9-49827e055566",
    name: "International Institute of Information Technology Hyderabad",
    shortName: "IIIT Hyderabad",
    locality: "Gachibowli",
    city: "Hyderabad",
    gate: { lat: 17.4454, lng: 78.3489 },
  },
  {
    id: "jntuh",
    supabaseId: "e460a2f9-b54d-459d-aecb-e446ff5853a9",
    name: "Jawaharlal Nehru Technological University Hyderabad",
    shortName: "JNTUH",
    locality: "Kukatpally",
    city: "Hyderabad",
    gate: { lat: 17.4933, lng: 78.3915 },
  },
  {
    id: "ou",
    supabaseId: "f2bbf4a6-de7c-43e4-ad64-f890eea12f2f",
    name: "Osmania University",
    shortName: "OU",
    locality: "Tarnaka",
    city: "Hyderabad",
    gate: { lat: 17.4139, lng: 78.5283 },
  },
  {
    id: "vnrit",
    supabaseId: "08600847-6fd2-4db3-899f-749f2d7bdee8",
    name: "VNR Vignana Jyothi Institute of Engineering and Technology",
    shortName: "VNR VJIET",
    locality: "Bachupally",
    city: "Hyderabad",
    gate: { lat: 17.5350, lng: 78.3850 },
  },
];

export const DEFAULT_CAMPUS_ID = "cbit";

export function getCampus(id: string): Campus {
  const campus = campuses.find((c) => c.id === id) ?? campuses[0];
  if (!campus) throw new Error("No campuses configured");
  return campus;
}

