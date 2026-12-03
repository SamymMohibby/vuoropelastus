import type { Person, Site, Visit } from "./scheduling";

export type Role = "Ylläpitäjä" | "Työnjohtaja" | "Siivooja";
export type DemoUser = {
  id: string;
  name: string;
  role: Role;
  person?: Person;
};
export const demoUsers: DemoUser[] = [
  { id: "aino", name: "Aino Lehto", role: "Ylläpitäjä" },
  { id: "elli", name: "Elli Tammi", role: "Työnjohtaja" },
  { id: "sanna", name: "Sanna Laine", role: "Siivooja", person: "Sanna" },
  { id: "mira", name: "Mira Koski", role: "Siivooja", person: "Mira" },
  { id: "leo", name: "Leo Saarinen", role: "Siivooja", person: "Leo" },
];
export const initial: Visit[] = [
  { site: "Meri", start: 510, end: 570, person: "Mira" },
  { site: "Puisto", start: 540, end: 570, person: "Leo" },
  { site: "Aava", start: 600, end: 660, person: "Sanna" },
  { site: "Kajo", start: 675, end: 735 },
  { site: "Kide", start: 765, end: 825, person: "Sanna" },
  { site: "Valo", start: 855, end: 900, person: "Sanna" },
];
export const absenceSites = initial
  .filter((visit) => visit.person === "Sanna")
  .map((visit) => visit.site);
export const meta: Record<
  Site,
  { color: string; light: string; building: number; address: string }
> = {
  Aava: {
    color: "#a9c7bd",
    light: "#e0eee8",
    building: 1,
    address: "Merituulentie 8",
  },
  Kide: {
    color: "#d8b5a2",
    light: "#f5e6db",
    building: 2,
    address: "Kidekuja 4",
  },
  Valo: {
    color: "#e4c876",
    light: "#f9edc8",
    building: 3,
    address: "Valopolku 12",
  },
  Kajo: {
    color: "#b8b9cf",
    light: "#e9e9f3",
    building: 4,
    address: "Kauppakatu 16",
  },
  Meri: {
    color: "#93b4c6",
    light: "#dfecf2",
    building: 5,
    address: "Rantatie 3",
  },
  Puisto: {
    color: "#c6b7a4",
    light: "#ede6dc",
    building: 6,
    address: "Puistokatu 5",
  },
};
export const times = (n: number) =>
  `${String(Math.floor(n / 60)).padStart(2, "0")}.${String(n % 60).padStart(2, "0")}`;
export const duration = (n: number) =>
  `${Math.floor(n / 60)} t ${String(n % 60).padStart(2, "0")} min`;
