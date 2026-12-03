import { duration, times } from "./demoData";
import type { Candidate, Visit } from "./scheduling";

type PreviewComparisonProps = {
  visit: Visit;
  candidate: Candidate;
  otherOpenCount: number;
};

export function PreviewComparison({
  visit,
  candidate,
  otherOpenCount,
}: PreviewComparisonProps) {
  const workloadBefore =
    candidate.workload === null ? "Ei tiedossa" : duration(candidate.workload);
  const workloadAfter =
    candidate.projectedWorkload === null
      ? "Ei tiedossa"
      : duration(candidate.projectedWorkload);
  const arrival =
    candidate.arrival === null ? "Ei tiedossa" : times(candidate.arrival);
  const addedTravel =
    candidate.added === null
      ? "Ei tiedossa"
      : `${candidate.added > 0 ? "+" : ""}${candidate.added} min`;

  let coverage = "Valinta ei poista viimeistä sopivaa tekijää.";
  if (!candidate.feasible) {
    coverage = "Vaikutus vahvistuu vasta, kun valinta on mahdollinen.";
  } else if (candidate.lost.length > 0) {
    coverage = `Ilman sopivaa tekijää: ${candidate.lost.map((item) => item.site).join(", ")}.`;
  }

  return (
    <section className="preview-comparison" aria-label="Valinnan vaikutus">
      <div className="preview-comparison-heading">
        <span className="label">VALINNAN VAIKUTUS</span>
        <span>Ennen → jälkeen</span>
      </div>
      <dl>
        <div>
          <dt>Saapuminen</dt>
          <dd>
            Käynti {times(visit.start)} · saapuu {arrival}
          </dd>
        </div>
        <div>
          <dt>Työmäärä</dt>
          <dd>
            {workloadBefore} → {workloadAfter}
          </dd>
        </div>
        <div>
          <dt>Lisäsiirtymä</dt>
          <dd>{addedTravel}</dd>
        </div>
      </dl>
      <p>
        <strong>Muut avoimet: {otherOpenCount}.</strong> {coverage}
      </p>
    </section>
  );
}
