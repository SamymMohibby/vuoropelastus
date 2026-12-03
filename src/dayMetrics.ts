import { journeys, routeTravel } from "./scheduling";
import type { Person, Visit } from "./scheduling";

type Workload = { person: Person; minutes: number | null };

function routesFor(visits: Visit[], people: Person[]) {
  return people.map((person) => ({
    person,
    visits: visits
      .filter((visit) => visit.person === person)
      .sort((a, b) => a.start - b.start),
  }));
}

function sumKnown(values: (number | null)[]): number | null {
  if (values.some((value) => value === null)) return null;
  return values.reduce<number>((total, value) => total + (value ?? 0), 0);
}

export function calculateDayOverview(
  visits: Visit[],
  initialVisits: Visit[],
  absent: boolean,
  routes: Record<string, number> = journeys,
) {
  // After the absence, compare only available workers' original routes.
  const people: Person[] = absent ? ["Mira", "Leo"] : ["Sanna", "Mira", "Leo"];
  const currentRoutes = routesFor(visits, people);
  const originalRoutes = routesFor(initialVisits, people);
  const workloads: Workload[] = currentRoutes.map(
    ({ person, visits: assigned }) => {
      const travel = routeTravel(assigned, routes);
      const visitMinutes = assigned.reduce(
        (sum, visit) => sum + visit.end - visit.start,
        0,
      );
      return {
        person,
        minutes: travel === null ? null : visitMinutes + travel,
      };
    },
  );
  const currentTravel = sumKnown(
    currentRoutes.map((route) => routeTravel(route.visits, routes)),
  );
  const originalTravel = sumKnown(
    originalRoutes.map((route) => routeTravel(route.visits, routes)),
  );

  return {
    unassignedCount: visits.filter((visit) => !visit.person).length,
    workloads,
    totalWorkload: sumKnown(workloads.map((workload) => workload.minutes)),
    addedTravel:
      currentTravel === null || originalTravel === null
        ? null
        : currentTravel - originalTravel,
  };
}
