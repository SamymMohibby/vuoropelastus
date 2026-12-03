import type { ReactNode } from "react";
import { Sun } from "lucide-react";
import { Building } from "./Building";
import { meta, times } from "./demoData";
import type { DemoUser } from "./demoData";
import type { Visit } from "./scheduling";

type EmployeeScheduleProps = {
  user: DemoUser;
  visits: Visit[];
  header: ReactNode;
};

export function EmployeeSchedule({
  user,
  visits,
  header,
}: EmployeeScheduleProps) {
  const myVisits = user.person
    ? visits.filter((visit) => visit.person === user.person)
    : [];
  return (
    <>
      {header}
      <main className="secondary-main">
        <div className="breadcrumbs">
          Oma päivä <span>/</span> Tiistai
        </div>
        <div className="secondary-heading">
          <div className="eyebrow">
            <Sun size={15} /> OMA TYÖPÄIVÄ
          </div>
          <h1>
            Huomenta, {user.name.split(" ")[0]}
            <span>.</span>
          </h1>
          <p>Tiistai 8.12.2026 · työvuoro 08.00–16.00</p>
        </div>
        <section className="card own-schedule">
          <div className="label">OMAT KÄYNNIT</div>
          <h2>Päivän aikataulu</h2>
          {myVisits.length ? (
            myVisits.map((visit) => (
              <div className="own-visit" key={visit.site}>
                <div
                  className="own-art"
                  style={{ background: meta[visit.site].light }}
                >
                  <Building site={visit.site} />
                </div>
                <div>
                  <strong>{visit.site}</strong>
                  <p>{meta[visit.site].address}</p>
                </div>
                <span>
                  {times(visit.start)}–{times(visit.end)}
                </span>
              </div>
            ))
          ) : (
            <p className="muted">
              Sinulle ei ole osoitettu käyntejä tässä demossa.
            </p>
          )}
        </section>
        <div className="bottom-note">✳ Kuvitteellinen demoaineisto</div>
      </main>
    </>
  );
}
