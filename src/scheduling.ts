export type Site = "Aava" | "Kide" | "Valo" | "Kajo" | "Meri" | "Puisto";
export type Person = "Sanna" | "Mira" | "Leo";
export type Visit = { site: Site; start: number; end: number; person?: Person };
export type AccessApprovals = Record<Site, Partial<Record<Person, boolean>>>;

export const initialAccess: AccessApprovals = {
  Aava: { Sanna: true, Mira: true, Leo: true },
  Kide: { Sanna: true, Mira: false, Leo: true },
  Valo: { Sanna: true, Mira: true, Leo: true },
  Kajo: { Mira: true, Leo: true },
  Meri: { Mira: true, Leo: true },
  Puisto: { Mira: true, Leo: true },
};

export const shifts: Record<Person, { start: number; end: number }> = {
  Sanna: { start: 480, end: 960 },
  Mira: { start: 480, end: 960 },
  Leo: { start: 480, end: 960 },
};

export const journeys: Record<string, number> = {
  "Aava-Meri": 50,
  "Aava-Puisto": 20,
  "Aava-Kajo": 15,
  "Aava-Kide": 20,
  "Aava-Valo": 25,
  "Kajo-Meri": 20,
  "Kajo-Puisto": 20,
  "Kajo-Kide": 20,
  "Kajo-Valo": 20,
  "Kide-Meri": 25,
  "Kide-Puisto": 25,
  "Kide-Valo": 15,
  "Meri-Valo": 30,
  "Puisto-Valo": 30,
};

const cleaners: Person[] = ["Leo", "Mira"];
type Rules = { journeys: Record<string, number>; shifts: typeof shifts };
const defaultRules: Rules = { journeys, shifts };

function travel(
  from: Site,
  to: Site,
  routes: Rules["journeys"],
): number | null {
  // The demo uses symmetric travel times; a missing route stays unknown.
  return routes[`${from}-${to}`] ?? routes[`${to}-${from}`] ?? null;
}

export function routeTravel(
  route: Visit[],
  routes: Rules["journeys"],
): number | null {
  let total = 0;
  for (let index = 1; index < route.length; index++) {
    const minutes = travel(route[index - 1].site, route[index].site, routes);
    if (minutes === null) return null;
    total += minutes;
  }
  return total;
}

export function evaluation(
  visit: Visit,
  person: Person,
  all: Visit[],
  access: AccessApprovals = initialAccess,
  rules: Rules = defaultRules,
) {
  const prior = all
    .filter((item) => item.person === person && item.site !== visit.site)
    .sort((a, b) => a.start - b.start);
  // Insert the visit between confirmed jobs to check travel on both sides.
  const route = [...prior, visit].sort((a, b) => a.start - b.start);
  const index = route.indexOf(visit);
  const before = route[index - 1];
  const after = route[index + 1];
  const from = before ? travel(before.site, visit.site, rules.journeys) : 0;
  const to = after ? travel(visit.site, after.site, rules.journeys) : 0;
  const priorTravel = routeTravel(prior, rules.journeys);
  const proposedTravel = routeTravel(route, rules.journeys);
  const missingTravel =
    from === null ||
    to === null ||
    priorTravel === null ||
    proposedTravel === null;
  const arrival =
    from === null ? null : before ? before.end + from : visit.start;
  const late = arrival === null ? 0 : Math.max(0, arrival - visit.start);
  const nextConflict = !!after && to !== null && visit.end + to > after.start;
  const outsideShift =
    visit.start < rules.shifts[person].start ||
    visit.end > rules.shifts[person].end;
  const unqualified =
    person === "Sanna" || (visit.site === "Kajo" && person !== "Leo");
  const accessPending = access[visit.site][person] !== true;
  const operationallyFeasible =
    !missingTravel && !late && !nextConflict && !outsideShift && !unqualified;
  const workload =
    priorTravel === null
      ? null
      : prior.reduce((sum, item) => sum + item.end - item.start, 0) +
        priorTravel;
  const added =
    proposedTravel === null || priorTravel === null
      ? null
      : proposedTravel - priorTravel;
  const projectedWorkload =
    workload === null || added === null
      ? null
      : workload + visit.end - visit.start + added;

  return {
    feasible: operationallyFeasible && !accessPending,
    operationallyFeasible,
    accessPending,
    missingTravel,
    outsideShift,
    unqualified,
    late,
    nextConflict,
    arrival,
    added,
    from,
    workload,
    projectedWorkload,
    visitCount: prior.length,
  };
}

export function ranked(
  visit: Visit,
  all: Visit[],
  access: AccessApprovals = initialAccess,
) {
  return (
    cleaners
      .map((person) => {
        const check = evaluation(visit, person, all, access);
        const proposed = all.map((item) =>
          item.site === visit.site ? { ...item, person } : item,
        );
        // Check whether this assignment removes the last option for another visit.
        const lost = all.filter(
          (item) =>
            !item.person &&
            item.site !== visit.site &&
            cleaners.some(
              (candidate) => evaluation(item, candidate, all, access).feasible,
            ) &&
            !cleaners.some(
              (candidate) =>
                evaluation(item, candidate, proposed, access).feasible,
            ),
        );
        return { person, ...check, lost };
      })
      // Rank feasible choices by coverage, workload, then added travel.
      .sort(
        (a, b) =>
          Number(b.feasible) - Number(a.feasible) ||
          Number(b.operationallyFeasible) - Number(a.operationallyFeasible) ||
          a.lost.length - b.lost.length ||
          (a.projectedWorkload ?? Infinity) -
            (b.projectedWorkload ?? Infinity) ||
          (a.added ?? Infinity) - (b.added ?? Infinity),
      )
  );
}

export type Candidate = ReturnType<typeof ranked>[number];
export function recommendationReason(
  current: Candidate,
  other: Candidate,
  recommended: Candidate,
): string {
  if (!current.feasible || current.lost.length > 0) return "";
  if (current.person !== recommended.person)
    return `${recommended.person} on suositeltu kokonaisarvion perusteella.`;
  if (!other.feasible)
    return "Toinen ehdokas ei ole tällä hetkellä mahdollinen tälle käynnille.";
  if (current.lost.length < other.lost.length)
    return "Valinta säilyttää tekijät useammalle avoimelle käynnille.";
  if (
    (current.projectedWorkload ?? Infinity) <
    (other.projectedWorkload ?? Infinity)
  )
    return "Valinta tasaa päivän arvioitua työmäärää.";
  if ((current.added ?? Infinity) < (other.added ?? Infinity))
    return "Työmäärät ovat samat, joten lyhyempi lisämatka ratkaisee.";
  return "Ehdokkaat ovat tasavertaisia näillä perusteilla.";
}
