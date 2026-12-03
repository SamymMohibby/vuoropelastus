import { absenceSites } from "./demoData";
import type { Visit } from "./scheduling";

export function OutcomeSummary({ visits }: { visits: Visit[] }) {
  const affected = visits.filter((visit) => absenceSites.includes(visit.site));
  const assignedCount = affected.filter((visit) => visit.person).length;
  const otherOpen = visits.filter(
    (visit) => !visit.person && !absenceSites.includes(visit.site),
  );
  const totalOpen = visits.filter((visit) => !visit.person).length;
  const complete = assignedCount === absenceSites.length;

  return (
    <section
      className="outcome card"
      aria-label="Poissaolon tilanne"
      aria-live="polite"
    >
      <div className="outcome-main">
        <span className="label">POISSAOLON TILANNE</span>
        <strong>
          {assignedCount} / {absenceSites.length} käyntiä järjestetty
        </strong>
        <p>{totalOpen} avointa käyntiä yhteensä.</p>
        {complete && (
          <ul className="outcome-assignments">
            {affected.map((visit) => (
              <li key={visit.site}>
                {visit.site}: {visit.person}
              </li>
            ))}
          </ul>
        )}
        <p>
          {otherOpen.length
            ? `Muut avoimet käynnit: ${otherOpen.map((visit) => visit.site).join(", ")}.`
            : "Ei muita avoimia käyntejä."}
        </p>
      </div>
      <span>
        {complete ? "Poissaolon käynnit järjestetty" : "Järjestely kesken"}
      </span>
    </section>
  );
}
