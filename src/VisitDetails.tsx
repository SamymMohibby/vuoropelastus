import { Check, Clock3, Sparkles, Sun, Users } from "lucide-react";
import { Building } from "./Building";
import { duration, meta, times } from "./demoData";
import type { Candidate, Person, Site, Visit } from "./scheduling";
import { recommendationReason } from "./scheduling";
import { PreviewComparison } from "./PreviewComparison";

type VisitDetailsProps = {
  absent: boolean;
  selected: Site;
  visit: Visit;
  candidate: Person;
  options: Candidate[];
  current: Candidate;
  otherOpenCount: number;
  conflict: boolean;
  reason: string;
  onCandidateChange: (person: Person) => void;
  onSave: () => void;
  onApproveAccess: () => void;
};

function describeBlock(candidate: Candidate): {
  title: string;
  detail: string;
} {
  if (candidate.missingTravel) {
    return {
      title: "Matka-aika puuttuu",
      detail: "Matka-aikaa ei ole määritelty. Sijaista ei voi vahvistaa.",
    };
  }
  if (candidate.outsideShift) {
    return {
      title: "Käynti on työvuoron ulkopuolella",
      detail: "Käynti ei mahdu työntekijän työvuoroon.",
    };
  }
  if (candidate.unqualified) {
    return {
      title: "Osaamisvaatimus ei täyty",
      detail: "Työntekijällä ei ole käynnin vaatimaa osaamista.",
    };
  }
  if (candidate.accessPending && candidate.operationallyFeasible) {
    return {
      title: "Asiakkaan hyväksyntä puuttuu",
      detail:
        "Asiakkaan hyväksyntä on kirjattava ennen vahvistusta. Tämä on kuvitteellinen demokirjaus.",
    };
  }
  if (candidate.late && candidate.arrival !== null) {
    return {
      title: `Saapuu ${candidate.late} min myöhässä`,
      detail: `Edellisen käynnin jälkeen matka kestää ${candidate.from} min, joten saapuminen on klo ${times(candidate.arrival)}.`,
    };
  }
  return {
    title: "Ristiriita vahvistetun käynnin kanssa",
    detail: "Työntekijä ei ehdi seuraavalle vahvistetulle käynnille.",
  };
}

export function VisitDetails({
  absent,
  selected,
  visit,
  candidate,
  options,
  current,
  otherOpenCount,
  conflict,
  reason,
  onCandidateChange,
  onSave,
  onApproveAccess,
}: VisitDetailsProps) {
  const block = describeBlock(current);
  return (
    <aside className="details card">
      {!absent ? (
        <>
          <div className="detail-top">
            <span className="label">KÄYNNIN TIEDOT</span>
            <span className="detail-count">TIISTAI</span>
          </div>
          <div className="empty-detail">
            <div className="sun-illustration">
              <Sun size={28} />
            </div>
            <h3>Hyvä päivä alkaa suunnitelmasta.</h3>
            <p>
              Kirjaa poissaolo, niin autamme löytämään käynneille sopivat
              tekijät.
            </p>
          </div>
          <div className="detail-note">
            <Sparkles size={18} />
            <span>Voit vertailla vaihtoehtoja ennen vahvistamista.</span>
          </div>
        </>
      ) : (
        <>
          <div className="detail-top">
            <span className="label">VALITTU KÄYNTI</span>
            <span className="detail-count">
              {visit.person ? "VAHVISTETTU" : "ILMAN TEKIJÄÄ"}
            </span>
          </div>
          <div className="site-intro">
            <div>
              <h2>{selected}</h2>
              <p>{meta[selected].address}</p>
              <div className="site-time">
                <Clock3 size={15} /> {times(visit.start)}–{times(visit.end)}{" "}
                <span>·</span> {visit.end - visit.start} min
              </div>
            </div>
            <div
              className="site-art"
              style={{ background: meta[selected].light }}
            >
              <Building site={selected} />
            </div>
          </div>
          <div className="divider" />
          {visit.person ? (
            <div className="impact">
              <strong>
                <Check size={16} /> Vahvistettu: {visit.person}
              </strong>
              <p>
                Käynti on tallennettu aikatauluun. Voit perua viimeisimmän
                muutoksen Kumoa-painikkeella.
              </p>
            </div>
          ) : (
            <>
              <div className="candidate-heading">
                <div>
                  <span className="label">VALITSE SIJAINEN</span>
                  <p>Esikatsele ennen vahvistamista</p>
                </div>
                <Users size={19} />
              </div>
              <div className="candidates">
                {options.map((option) => (
                  <button
                    key={option.person}
                    className={`candidate ${candidate === option.person ? "active" : ""}`}
                    onClick={() => onCandidateChange(option.person)}
                    aria-pressed={candidate === option.person}
                  >
                    <span
                      className={`radio ${candidate === option.person ? "checked" : ""}`}
                    />
                    <span className="candidate-avatar">{option.person[0]}</span>
                    <span className="candidate-text">
                      <strong>{option.person}</strong>
                      <small>{`${option.visitCount} käyntiä · ${option.workload === null ? "matka-aika puuttuu" : `${duration(option.workload)} nyt`}`}</small>
                      <small>
                        {option.projectedWorkload === null
                          ? "Työmäärä ei tiedossa"
                          : `Valinnan jälkeen ${duration(option.projectedWorkload)}`}
                      </small>
                    </span>
                    {option.person === options[0].person && option.feasible && (
                      <span className="recommended">SUOSITUS</span>
                    )}
                  </button>
                ))}
              </div>
              <PreviewComparison
                visit={visit}
                candidate={current}
                otherOpenCount={otherOpenCount}
              />
              {conflict ? (
                <div className="impact warning">
                  <strong>⚠ {block.title}</strong>
                  <p>{block.detail}</p>
                  {current.accessPending && current.operationallyFeasible && (
                    <button
                      className="outline access-approval"
                      onClick={onApproveAccess}
                    >
                      Kirjaa asiakkaan hyväksyntä
                    </button>
                  )}
                </div>
              ) : current.lost.length ? (
                <div className="impact warning">
                  <strong>⚠ Avoin käynti jää ilman tekijää</strong>
                  <p>
                    {current.lost.map((x) => x.site).join(", ")}: viimeinen
                    sopiva tekijä poistuu.
                  </p>
                </div>
              ) : (
                <div className="impact">
                  <strong>
                    <Check size={16} /> {candidate} sopii käynnille
                  </strong>
                  <p>
                    {reason} Lisämatka {current.added} min. Työmäärään lasketaan
                    käynnit ja niiden väliset matkat.
                  </p>
                </div>
              )}
              <details className="recommendation-explanation">
                <summary>Miksi tämä suositus?</summary>
                <p>
                  {options[0].feasible
                    ? `${options[0].person} on nykyisillä tiedoilla suositeltu. ${recommendationReason(options[0], options[1], options[0]) || "Tarkista vaikutus muihin avoimiin käynteihin."}`
                    : "Yhtään vahvistuskelpoista sijaista ei ole tällä hetkellä."}
                </p>
                <ol>
                  <li>Varmistetaan osaaminen, pääsy, työvuoro ja siirtymät.</li>
                  <li>
                    Suositaan valintaa, joka säilyttää tekijät muille avoimille
                    käynneille.
                  </li>
                  <li>
                    Vertaillaan ennustettua työmäärää ja lopuksi lisäsiirtymää.
                  </li>
                </ol>
              </details>
              <div className="confirm-area">
                <span>
                  <span className="legend-preview" /> Esikatselu · ei vielä
                  tallennettu
                </span>
                <button
                  className="primary confirm"
                  disabled={conflict || !!visit.person}
                  onClick={onSave}
                >
                  {visit.person ? "Käynti vahvistettu" : "Vahvista valinta"}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </aside>
  );
}
