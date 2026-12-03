import { useRef, useState } from "react";
import { Check, RotateCcw, Sun } from "lucide-react";
import { Building } from "./Building";
import { absenceSites, initial } from "./demoData";
import type { DemoUser } from "./demoData";
import { initialAccess, ranked, recommendationReason } from "./scheduling";
import type { AccessApprovals, Person, Site, Visit } from "./scheduling";
import { Schedule } from "./Schedule";
import { VisitDetails } from "./VisitDetails";
import { EmployeeSchedule } from "./EmployeeSchedule";
import { UserManagement } from "./UserManagement";
import { OutcomeSummary } from "./OutcomeSummary";
import { CompletionDialog } from "./CompletionDialog";

export function App({
  user,
  users,
  visits,
  setVisits,
  absent,
  setAbsent,
  access,
  setAccess,
  history,
  setHistory,
  onUsersChange,
  onLogout,
}: {
  user: DemoUser;
  users: DemoUser[];
  visits: Visit[];
  setVisits: (visits: Visit[]) => void;
  absent: boolean;
  setAbsent: (value: boolean) => void;
  access: AccessApprovals;
  setAccess: (value: AccessApprovals) => void;
  history: { visits: Visit[]; absent: boolean }[];
  setHistory: (history: { visits: Visit[]; absent: boolean }[]) => void;
  onUsersChange: (users: DemoUser[]) => void;
  onLogout: () => void;
}) {
  const [selected, setSelected] = useState<Site>("Aava");
  const [candidate, setCandidate] = useState<Person>("Leo");
  const [notice, setNotice] = useState("");
  const [adminView, setAdminView] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const undoButtonRef = useRef<HTMLButtonElement>(null);
  const visit = visits.find((item) => item.site === selected)!;
  const options = ranked(visit, visits, access);
  const current = options.find((option) => option.person === candidate)!;
  const conflict = !current.feasible;
  const other = options.find((option) => option.person !== candidate)!;
  const reason = recommendationReason(current, other, options[0]);
  const assignAbsent = () => {
    setHistory([...history, { visits, absent }]);
    setVisits(
      visits.map((item) =>
        item.person === "Sanna" ? { ...item, person: undefined } : item,
      ),
    );
    setAbsent(true);
    setSelected("Aava");
    setCandidate("Leo");
    setNotice("Sannan poissaolo kirjattu. Kolme käyntiä odottaa tekijää.");
  };
  const undo = () => {
    // Access approval is recorded separately, so undo only restores the schedule.
    const previous = history.at(-1);
    if (!previous) return;
    setVisits(previous.visits);
    setAbsent(previous.absent);
    setHistory(history.slice(0, -1));
    setShowCompletion(false);
    setNotice("Edellinen muutos kumottu.");
  };
  const reset = () => {
    setVisits(initial);
    setAbsent(false);
    setAccess(initialAccess);
    setSelected("Aava");
    setCandidate("Leo");
    setHistory([]);
    setShowCompletion(false);
    setNotice("Demon alkutila palautettu.");
  };
  const save = () => {
    if (conflict || visit.person) return;
    setHistory([...history, { visits, absent }]);
    const updatedVisits = visits.map((item) =>
      item.site === selected ? { ...item, person: candidate } : item,
    );
    const isComplete = (schedule: Visit[]) =>
      absenceSites.every(
        (site) => schedule.find((item) => item.site === site)?.person,
      );
    if (!isComplete(visits) && isComplete(updatedVisits))
      setShowCompletion(true);
    setVisits(updatedVisits);
    setNotice(`${selected}: ${candidate} vahvistettu.`);
  };
  const pick = (site: Site) => {
    setSelected(site);
    const selectedVisit = visits.find((item) => item.site === site)!;
    setCandidate(ranked(selectedVisit, visits, access)[0].person);
  };
  const approveAccess = () => {
    setAccess({
      ...access,
      [selected]: { ...access[selected], [candidate]: true },
    });
    setNotice(`${selected}: asiakkaan hyväksyntä kirjattu demossa.`);
  };
  const header = (
    <header className="topbar">
      <div className="brand">
        <div className="brandmark">✳</div>
        <span>vuoropelastus</span>
        <span className="demo">DEMO</span>
      </div>
      <div className="top-right">
        <span>
          <Sun size={16} /> Tiistai 8.12.2026
        </span>
        <span className="top-clock">07.12</span>
        <span className="current-user">
          {user.name} · {user.role}
        </span>
        {user.role === "Ylläpitäjä" && (
          <button
            className="header-button"
            onClick={() => setAdminView(!adminView)}
          >
            {adminView ? "Työvuorot" : "Käyttäjät"}
          </button>
        )}
        <button className="header-button" onClick={onLogout}>
          Kirjaudu ulos
        </button>
        <div className="avatar">
          {user.name
            .split(" ")
            .map((part) => part[0])
            .join("")}
        </div>
      </div>
    </header>
  );
  if (user.role === "Siivooja") {
    return <EmployeeSchedule user={user} visits={visits} header={header} />;
  }
  if (adminView && user.role === "Ylläpitäjä") {
    return (
      <UserManagement
        user={user}
        users={users}
        onUsersChange={onUsersChange}
        header={header}
      />
    );
  }
  return (
    <>
      {header}
      <main>
        <div className="breadcrumbs">
          Työvuorot <span>/</span> Päivän näkymä
        </div>
        <section className="intro">
          <div>
            <div className="eyebrow">
              <Sun size={15} /> HUOMENTA, TYÖNJOHTAJA
            </div>
            <h1>
              Hyvää tiistaiaamua<span>.</span>
            </h1>
            <p>Pidetään päivän käynnit yhdessä liikkeessä.</p>
          </div>
          <div
            className="panorama"
            aria-label="Kuvitteellisten kohteiden siluetteja"
          >
            {(["Meri", "Aava", "Kide", "Valo", "Kajo", "Puisto"] as Site[]).map(
              (s) => (
                <Building key={s} site={s} />
              ),
            )}
          </div>
        </section>
        <section className={`absence ${absent ? "absence-recorded" : ""}`}>
          <div className="notice-icon">
            {absent ? <Check size={18} /> : <span>!</span>}
          </div>
          <div className="absence-copy">
            <div className="absence-title">
              {absent ? "Sanna · poissa tänään" : "Sanna on tänään poissa"}{" "}
              <span className="pill">
                {absent ? "KIRJATTU" : "POISSAOLOILMOITUS"}
              </span>
            </div>
            <p>
              {absent
                ? "Poissaolo kirjattu · 08.00–16.00"
                : "Sanna ilmoitti olevansa poissa koko päivän. Kolme käyntiä tarvitsee sijaisen."}
            </p>
          </div>
          <div className="absence-action">
            {!absent ? (
              <button className="primary" onClick={assignAbsent}>
                Kirjaa poissaolo
              </button>
            ) : (
              <button
                className="outline"
                ref={undoButtonRef}
                disabled={!history.length}
                onClick={undo}
              >
                <RotateCcw size={15} /> Kumoa
              </button>
            )}
          </div>
        </section>
        <div className="workarea">
          <Schedule
            visits={visits}
            absent={absent}
            selected={selected}
            visit={visit}
            candidate={candidate}
            conflict={conflict}
            late={current.late}
            onPick={pick}
            onReset={reset}
          />
          <VisitDetails
            absent={absent}
            selected={selected}
            visit={visit}
            candidate={candidate}
            options={options}
            current={current}
            otherOpenCount={
              visits.filter((item) => !item.person && item.site !== selected)
                .length
            }
            conflict={conflict}
            reason={reason}
            onCandidateChange={setCandidate}
            onSave={save}
            onApproveAccess={approveAccess}
          />
        </div>
        {absent && <OutcomeSummary visits={visits} />}
        {showCompletion && (
          <CompletionDialog
            visits={visits}
            onDismiss={() => setShowCompletion(false)}
            returnFocusRef={undoButtonRef}
          />
        )}
        <div className="bottom-note">
          <span>✳</span> Pieniä ratkaisuja, sujuvampia päiviä.{" "}
          <span className="fiction">Kuvitteellinen demoaineisto</span>
        </div>
        <div className="sr-only" aria-live="polite">
          {notice}
        </div>
      </main>
    </>
  );
}
