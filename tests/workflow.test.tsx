// @vitest-environment jsdom
import { afterEach, test, expect } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DemoShell } from "../src/DemoShell";
import { PreviewComparison } from "../src/PreviewComparison";
import { journeys, ranked } from "../src/scheduling";
import { initial } from "../src/demoData";
import { calculateDayOverview } from "../src/dayMetrics";

afterEach(cleanup);

test("day overview compares confirmed routes with the correct baseline", () => {
  const intact = calculateDayOverview(initial, initial, false);
  expect(intact.unassignedCount).toBe(1);
  expect(intact.totalWorkload).toBe(290);
  expect(intact.addedTravel).toBe(0);

  const absentSchedule = initial.map((visit) =>
    visit.person === "Sanna" ? { ...visit, person: undefined } : visit,
  );
  const afterAbsence = calculateDayOverview(absentSchedule, initial, true);
  expect(afterAbsence.unassignedCount).toBe(4);
  expect(afterAbsence.totalWorkload).toBe(90);
  expect(afterAbsence.addedTravel).toBe(0);

  const assigned = absentSchedule.map((visit) =>
    visit.site === "Aava" ? { ...visit, person: "Leo" as const } : visit,
  );
  const afterAssignment = calculateDayOverview(assigned, initial, true);
  expect(afterAssignment.unassignedCount).toBe(3);
  expect(afterAssignment.totalWorkload).toBe(170);
  expect(afterAssignment.addedTravel).toBe(20);
  expect(calculateDayOverview(absentSchedule, initial, true)).toEqual(
    afterAbsence,
  );

  const incompleteRoutes = { ...journeys };
  delete incompleteRoutes["Aava-Puisto"];
  const unknown = calculateDayOverview(
    assigned,
    initial,
    true,
    incompleteRoutes,
  );
  expect(unknown.totalWorkload).toBeNull();
  expect(unknown.addedTravel).toBeNull();
});

test("demo guidance and sign-in can be used with the keyboard", async () => {
  const user = userEvent.setup();
  render(<DemoShell />);

  await user.tab();
  expect(document.activeElement).toBe(screen.getByLabelText("Demokäyttäjä"));
  await user.tab();
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: "Jatka demoon" }),
  );
  await user.tab();
  expect(document.activeElement).toBe(screen.getByText("Näin kokeilet demoa"));
  await user.keyboard("{Enter}");
  expect(screen.getByText(/Vertaa sijaisia ja vahvista/)).toBeTruthy();
  await user.tab({ shift: true });
  await user.keyboard("{Enter}");
  expect(screen.getByRole("button", { name: "Kirjaa poissaolo" })).toBeTruthy();
});

test("preview identifies an open visit losing its last cleaner", () => {
  const visits = [
    { site: "Meri" as const, start: 480, end: 540, person: "Mira" as const },
    { site: "Puisto" as const, start: 540, end: 570, person: "Leo" as const },
    { site: "Aava" as const, start: 600, end: 660 },
    { site: "Kajo" as const, start: 660, end: 720 },
  ];
  const candidate = ranked(visits[2], visits).find(
    (option) => option.person === "Leo",
  )!;
  render(
    <PreviewComparison
      visit={visits[2]}
      candidate={candidate}
      otherOpenCount={1}
    />,
  );
  expect(screen.getByText(/Ilman sopivaa tekijää: Kajo/)).toBeTruthy();
});

test("supervisor can handle the absence, approve access, undo, and reset", async () => {
  const user = userEvent.setup();
  render(<DemoShell />);

  expect(screen.getByText("Näin kokeilet demoa")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Jatka demoon" }));
  await user.click(screen.getByRole("button", { name: "Kirjaa poissaolo" }));
  expect(screen.getByText("Sanna · poissa tänään")).toBeTruthy();
  expect(screen.queryByText(/Kolme käyntiä siirtyi/)).toBeNull();
  expect(screen.getByText("0 / 3 käyntiä järjestetty")).toBeTruthy();
  expect(screen.getByText(/4 avointa käyntiä yhteensä/)).toBeTruthy();
  const day = () =>
    within(screen.getByRole("region", { name: "Päivän tilanne" }));
  expect(day().getByText("4", { exact: false })).toBeTruthy();
  expect(day().getByText("1 t 30 min")).toBeTruthy();
  expect(day().getByText("0 min")).toBeTruthy();

  const details = () => within(screen.getByRole("complementary"));
  expect(
    details().getByRole("region", { name: "Valinnan vaikutus" }),
  ).toBeTruthy();
  expect(details().getByText("Käynti 10.00 · saapuu 09.50")).toBeTruthy();
  await user.click(details().getByText("Miksi tämä suositus?"));
  expect(details().getByText(/Varmistetaan osaaminen/)).toBeTruthy();
  await user.click(details().getByRole("button", { name: /Mira/ }));
  expect(day().getByText("1 t 30 min")).toBeTruthy();
  expect(day().getByText("0 min")).toBeTruthy();
  expect(details().getByText(/Saapuu 20 min myöhässä/)).toBeTruthy();
  expect(details().getByText("Käynti 10.00 · saapuu 10.20")).toBeTruthy();
  expect(
    (
      details().getByRole("button", {
        name: "Vahvista valinta",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  await user.click(details().getByRole("button", { name: /Leo/ }));
  await user.click(details().getByRole("button", { name: "Vahvista valinta" }));
  expect(details().getByText("Vahvistettu: Leo")).toBeTruthy();
  expect(screen.getByText("1 / 3 käyntiä järjestetty")).toBeTruthy();
  expect(day().getByText("2 t 50 min")).toBeTruthy();
  expect(day().getByText("+20 min")).toBeTruthy();

  await user.click(screen.getByTitle("Kide 12.45–13.45"));
  await user.click(details().getByRole("button", { name: /Mira/ }));
  expect(details().getByText(/Asiakkaan hyväksyntä puuttuu/)).toBeTruthy();
  expect(
    (
      details().getByRole("button", {
        name: "Vahvista valinta",
      }) as HTMLButtonElement
    ).disabled,
  ).toBe(true);
  await user.click(
    details().getByRole("button", { name: "Kirjaa asiakkaan hyväksyntä" }),
  );
  await user.click(details().getByRole("button", { name: "Vahvista valinta" }));
  expect(screen.getByText("2 / 3 käyntiä järjestetty")).toBeTruthy();
  expect(screen.queryByRole("dialog")).toBeNull();

  await user.click(screen.getByTitle("Valo 14.15–15.00"));
  await user.click(details().getByRole("button", { name: "Vahvista valinta" }));
  const outcome = within(
    screen.getByRole("region", { name: "Poissaolon tilanne" }),
  );
  expect(outcome.getByText("Poissaolon käynnit järjestetty")).toBeTruthy();
  expect(outcome.getByText("Aava: Leo")).toBeTruthy();
  expect(outcome.getByText("Kide: Mira")).toBeTruthy();
  expect(outcome.getByText("Valo: Leo")).toBeTruthy();
  expect(outcome.getByText("Muut avoimet käynnit: Kajo.")).toBeTruthy();
  const popup = within(screen.getByRole("dialog", { name: "Hyvää työtä!" }));
  expect(
    popup.getByText("Sannan kaikki kolme käyntiä on järjestetty."),
  ).toBeTruthy();
  expect(popup.getByText("Muut avoimet käynnit: Kajo.")).toBeTruthy();
  await user.click(popup.getByRole("button", { name: "Jatka aikatauluun" }));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(
    screen.getByRole("button", { name: /Kumoa/ }),
  );
  await user.click(screen.getByRole("button", { name: /Kumoa/ }));
  expect(screen.getByText("2 / 3 käyntiä järjestetty")).toBeTruthy();

  await user.click(screen.getByTitle("Valo 14.15–15.00"));
  await user.click(details().getByRole("button", { name: "Vahvista valinta" }));
  const reopened = screen.getByRole("dialog", { name: "Hyvää työtä!" });
  fireEvent(reopened, new Event("cancel", { bubbles: true, cancelable: true }));
  expect(screen.queryByRole("dialog")).toBeNull();
  await user.click(screen.getByRole("button", { name: /Kumoa/ }));

  await user.click(screen.getByRole("button", { name: /Kumoa/ }));
  expect(screen.getByText("1 / 3 käyntiä järjestetty")).toBeTruthy();
  await user.click(screen.getByTitle("Kide 12.45–13.45"));
  await user.click(details().getByRole("button", { name: /Mira/ }));
  expect(details().queryByText(/Asiakkaan hyväksyntä puuttuu/)).toBeNull();
  await user.click(screen.getByRole("button", { name: /Kumoa/ }));
  expect(day().getByText("1 t 30 min")).toBeTruthy();
  expect(day().getByText("0 min")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: /Kumoa/ }));
  expect(screen.getByRole("button", { name: "Kirjaa poissaolo" })).toBeTruthy();
  expect(day().getByText("4 t 50 min")).toBeTruthy();

  await user.click(screen.getByRole("button", { name: "Kirjaa poissaolo" }));
  await user.click(screen.getByTitle("Kide 12.45–13.45"));
  await user.click(details().getByRole("button", { name: /Mira/ }));
  expect(details().queryByText(/Asiakkaan hyväksyntä puuttuu/)).toBeNull();
  await user.click(screen.getByRole("button", { name: /Palauta demo/ }));
  await user.click(screen.getByRole("button", { name: "Kirjaa poissaolo" }));
  await user.click(screen.getByTitle("Kide 12.45–13.45"));
  await user.click(details().getByRole("button", { name: /Mira/ }));
  expect(details().getByText(/Asiakkaan hyväksyntä puuttuu/)).toBeTruthy();
});
