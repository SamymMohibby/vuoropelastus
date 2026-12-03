import { CalendarDays, ChevronDown, Clock3, RotateCcw } from "lucide-react";
import { meta, times } from "./demoData";
import type { Person, Site, Visit } from "./scheduling";
import { DayOverview } from "./DayOverview";

const left = (minutes: number) => `${((minutes - 480) / 480) * 100}%`;
const width = (start: number, end: number) => `${((end - start) / 480) * 100}%`;

type ScheduleProps = {
  visits: Visit[];
  absent: boolean;
  selected: Site;
  visit: Visit;
  candidate: Person;
  conflict: boolean;
  late: number;
  onPick: (site: Site) => void;
  onReset: () => void;
};

export function Schedule({
  visits,
  absent,
  selected,
  visit,
  candidate,
  conflict,
  late,
  onPick,
  onReset,
}: ScheduleProps) {
  const openCount = visits.filter((item) => !item.person).length;
  return (
    <section className="schedule card">
      <div className="section-head">
        <div>
          <div className="label">PÄIVÄN AIKATAULU</div>
          <h2>
            Tiistain työvuorot <span className="count">3 työntekijää</span>
          </h2>
        </div>
        <button className="date-button">
          <CalendarDays size={16} /> Ti 8.12. <ChevronDown size={14} />
        </button>
      </div>
      <DayOverview visits={visits} absent={absent} />
      <div className="schedule-sub">
        <span>Kaikki päivän käynnit yhdellä silmäyksellä</span>
        <span>
          <span className="legend-dot" /> Vahvistettu{" "}
          <span className="legend-preview" /> Esikatselu
        </span>
      </div>
      <div className="timeline-scroll">
        <div className="timeline">
          <div className="time-row">
            <div></div>
            <div className="hours">
              {Array.from({ length: 9 }, (_, i) => (
                <span key={i}>{String(i + 8).padStart(2, "0")}.00</span>
              ))}
            </div>
          </div>
          {(["Sanna", "Mira", "Leo", "Ilman tekijää"] as const).map(
            (person) => (
              <div
                className={`timeline-row ${person === "Ilman tekijää" ? "unassigned" : ""}`}
                key={person}
              >
                <div className="person">
                  <div
                    className={`person-avatar ${person === "Ilman tekijää" ? "empty-avatar" : ""}`}
                  >
                    {person === "Ilman tekijää" ? "!" : person.slice(0, 1)}
                  </div>
                  <div>
                    <strong>{person}</strong>
                    <small>
                      {person === "Ilman tekijää"
                        ? `${openCount} avointa`
                        : person === "Sanna" && absent
                          ? "Poissa"
                          : "08.00–16.00"}
                    </small>
                  </div>
                </div>
                <div className="track">
                  {Array.from({ length: 9 }, (_, i) => (
                    <i key={i} style={{ left: `${i * 12.5}%` }} />
                  ))}
                  {visits
                    .filter((v) =>
                      person === "Ilman tekijää"
                        ? !v.person
                        : v.person === person,
                    )
                    .map((v) => (
                      <button
                        key={v.site}
                        className={`visit ${selected === v.site && absent ? "selected" : ""}`}
                        style={{
                          left: left(v.start),
                          width: width(v.start, v.end),
                          background: meta[v.site].light,
                          borderColor: meta[v.site].color,
                        }}
                        onClick={() => absent && onPick(v.site)}
                        title={`${v.site} ${times(v.start)}–${times(v.end)}`}
                      >
                        <b>{v.site}</b>
                        <span>
                          {times(v.start)}–{times(v.end)}
                        </span>
                      </button>
                    ))}
                  {absent && !visit.person && person === candidate && (
                    <div
                      className={`visit ghost ${conflict ? "conflict" : ""}`}
                      style={{
                        left: left(visit.start),
                        width: width(visit.start, visit.end),
                        background: meta[visit.site].light,
                        borderColor: conflict
                          ? "#c28a37"
                          : meta[visit.site].color,
                      }}
                    >
                      <b>{visit.site}</b>
                      <span>
                        {times(visit.start)}–{times(visit.end)}
                      </span>
                    </div>
                  )}
                  {absent && late > 0 && person === candidate && (
                    <div className="delay" style={{ left: left(visit.start) }}>
                      ⌞ +{late} min myöhässä ⌝
                    </div>
                  )}
                </div>
              </div>
            ),
          )}
        </div>
      </div>
      <div className="timeline-footer">
        <span>
          <Clock3 size={15} /> Aikataulu pysyy paikallaan vaihtoehtoja
          vertaillessa
        </span>
        <button onClick={onReset}>
          <RotateCcw size={14} /> Palauta demo
        </button>
      </div>
    </section>
  );
}
