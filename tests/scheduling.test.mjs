import assert from "node:assert/strict";
import test from "node:test";
import {
  evaluation,
  initialAccess,
  journeys,
  ranked,
  shifts,
} from "../src/scheduling.ts";

const base = [
  { site: "Meri", start: 510, end: 570, person: "Mira" },
  { site: "Puisto", start: 540, end: 570, person: "Leo" },
  { site: "Aava", start: 600, end: 660 },
  { site: "Kajo", start: 675, end: 735 },
  { site: "Kide", start: 765, end: 825 },
  { site: "Valo", start: 855, end: 900 },
];
const visit = (schedule, site) => schedule.find((item) => item.site === site);
const assign = (schedule, site, person) =>
  schedule.map((item) => (item.site === site ? { ...item, person } : item));
const approvedAccess = {
  ...initialAccess,
  Kide: { ...initialAccess.Kide, Mira: true },
};

test("Aava recommends Leo because Mira cannot arrive on time", () => {
  const results = ranked(visit(base, "Aava"), base);
  assert.equal(results[0].person, "Leo");
  assert.equal(results.find((item) => item.person === "Mira").late, 20);
});

test("Kide favors the lighter workload after Leo takes Aava and Kajo, and updates after undo", () => {
  const afterAava = assign(base, "Aava", "Leo");
  const afterKajo = assign(afterAava, "Kajo", "Leo");
  const before = ranked(visit(afterAava, "Kide"), afterAava, approvedAccess);
  const after = ranked(visit(afterKajo, "Kide"), afterKajo, approvedAccess);
  assert.equal(after[0].person, "Mira");
  assert.equal(after.find((item) => item.person === "Leo").visitCount, 3);
  assert.equal(after.find((item) => item.person === "Leo").workload, 185);
  assert.equal(
    after.find((item) => item.person === "Leo").projectedWorkload,
    265,
  );
  assert.ok(after[0].projectedWorkload < after[1].projectedWorkload);
  const undone = afterKajo.map((item) =>
    item.site === "Kajo" ? { ...item, person: undefined } : item,
  );
  assert.deepEqual(
    ranked(visit(undone, "Kide"), undone, approvedAccess),
    before,
  );
  assert.ok(
    before.find((item) => item.person === "Leo").workload <
      after.find((item) => item.person === "Leo").workload,
  );
});

test("customer approval is required and changes feasibility without changing the schedule", () => {
  const kide = visit(base, "Kide");
  assert.equal(evaluation(kide, "Mira", base).accessPending, true);
  assert.equal(evaluation(kide, "Mira", base).feasible, false);
  assert.equal(evaluation(kide, "Mira", base, approvedAccess).feasible, true);
  assert.equal(kide.person, undefined);
});

test("Aava and Kide remain feasible in either assignment order", () => {
  const afterAava = assign(base, "Aava", "Leo");
  assert.equal(
    evaluation(visit(afterAava, "Kide"), "Mira", afterAava, approvedAccess)
      .feasible,
    true,
  );
  const afterKide = assign(base, "Kide", "Mira");
  assert.equal(
    evaluation(visit(afterKide, "Aava"), "Leo", afterKide, approvedAccess)
      .feasible,
    true,
  );
  const firstOrder = assign(afterAava, "Kide", "Mira");
  const secondOrder = assign(afterKide, "Aava", "Leo");
  assert.deepEqual(firstOrder, secondOrder);
  assert.equal(
    evaluation(visit(firstOrder, "Kajo"), "Leo", firstOrder, approvedAccess)
      .feasible,
    true,
  );
});

test("visits outside the shift and routes with unknown travel are blocked", () => {
  const lateVisit = { ...visit(base, "Valo"), start: 950, end: 1000 };
  assert.equal(evaluation(lateVisit, "Leo", base).outsideShift, true);
  assert.equal(evaluation(lateVisit, "Leo", base).feasible, false);
  const incompleteRoutes = { ...journeys };
  delete incompleteRoutes["Aava-Puisto"];
  const candidate = evaluation(
    visit(base, "Aava"),
    "Leo",
    base,
    approvedAccess,
    { journeys: incompleteRoutes, shifts },
  );
  assert.equal(candidate.missingTravel, true);
  assert.equal(candidate.feasible, false);
  assert.equal(candidate.projectedWorkload, null);
});

test("protecting the last cleaner takes priority over a lighter workload", () => {
  const schedule = [
    { site: "Meri", start: 480, end: 540, person: "Mira" },
    { site: "Puisto", start: 540, end: 570, person: "Leo" },
    { site: "Aava", start: 600, end: 660 },
    { site: "Kajo", start: 660, end: 720 },
  ];
  const results = ranked(visit(schedule, "Aava"), schedule);
  assert.equal(results[0].person, "Mira");
  assert.equal(results[1].lost[0].site, "Kajo");
  assert.ok(results[0].projectedWorkload > results[1].projectedWorkload);
});
