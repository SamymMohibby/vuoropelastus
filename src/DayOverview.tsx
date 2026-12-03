import { initial, duration } from "./demoData";
import { calculateDayOverview } from "./dayMetrics";
import type { Visit } from "./scheduling";

function displayDuration(minutes: number | null): string {
  return minutes === null ? "Ei tiedossa" : duration(minutes);
}

export function DayOverview({
  visits,
  absent,
}: {
  visits: Visit[];
  absent: boolean;
}) {
  const { unassignedCount, workloads, totalWorkload, addedTravel } =
    calculateDayOverview(visits, initial, absent);

  return (
    <section className="day-overview" aria-label="Päivän tilanne">
      <div className="day-overview-heading">
        <span className="label">PÄIVÄN TILANNE</span>
        <span>Vahvistettu aikataulu</span>
      </div>
      <div className="day-overview-metrics">
        <div className="day-metric">
          <span>Ilman tekijää</span>
          <strong>
            {unassignedCount} <small>käyntiä</small>
          </strong>
          <small>Sisältää kaikki avoimet käynnit</small>
        </div>
        <div className="day-metric">
          <span>Työmäärä yhteensä</span>
          <strong>{displayDuration(totalWorkload)}</strong>
          <small>
            {workloads
              .map(
                ({ person, minutes }) =>
                  `${person} ${displayDuration(minutes)}`,
              )
              .join(" · ")}
          </small>
        </div>
        <div className="day-metric">
          <span>Lisäsiirtymät</span>
          <strong>
            {addedTravel === null
              ? "Ei tiedossa"
              : `${addedTravel > 0 ? "+" : ""}${addedTravel} min`}
          </strong>
          <small>
            {absent
              ? "Verrattuna muiden alkuperäisiin reitteihin"
              : "Verrattuna alkuperäisiin reitteihin"}
          </small>
        </div>
      </div>
      <p className="day-overview-note">
        Työmäärä sisältää käynnit ja niiden väliset siirtymät. Esikatselu ei
        muuta lukuja.
      </p>
    </section>
  );
}
