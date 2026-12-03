import { useState } from "react";
import { Sparkles, Sun } from "lucide-react";
import { Building } from "./Building";
import { App } from "./App";
import { demoUsers, initial } from "./demoData";
import type { Site, Visit } from "./scheduling";
import { initialAccess } from "./scheduling";

export function DemoShell() {
  const [users, setUsers] = useState(demoUsers);
  const [visits, setVisits] = useState(initial);
  const [absent, setAbsent] = useState(false);
  const [access, setAccess] = useState(initialAccess);
  const [history, setHistory] = useState<
    { visits: Visit[]; absent: boolean }[]
  >([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [chosen, setChosen] = useState("elli");
  const active = users.find((user) => user.id === activeId);
  if (!active)
    return (
      <div className="login-page">
        <header className="topbar">
          <div className="brand">
            <div className="brandmark">✳</div>
            <span>vuoropelastus</span>
            <span className="demo">DEMO</span>
          </div>
          <div className="login-topnote">Kuvitteellinen demoympäristö</div>
        </header>
        <main className="login-main">
          <div className="login-layout">
            <section className="login-copy">
              <div className="eyebrow">
                <Sun size={15} /> PAREMPI ALKU TYÖPÄIVÄLLE
              </div>
              <h1>
                Hyvää huomenta<span>.</span>
              </h1>
              <p>
                Kun suunnitelmat muuttuvat, löydetään yhdessä uusi tapa jatkaa.
              </p>
              <div className="login-panorama" aria-hidden="true">
                {(
                  ["Meri", "Aava", "Kide", "Valo", "Kajo", "Puisto"] as Site[]
                ).map((s) => (
                  <Building key={s} site={s} />
                ))}
              </div>
            </section>
            <section className="login-card card">
              <span className="label">TERVETULOA DEMOON</span>
              <h2>Kirjaudu sisään</h2>
              <p>
                Valitse kuvitteellinen käyttäjä ja tutustu näkymään hänen
                roolissaan.
              </p>
              <label htmlFor="demo-user">Demokäyttäjä</label>
              <select
                id="demo-user"
                value={chosen}
                onChange={(event) => setChosen(event.target.value)}
              >
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} · {user.role}
                  </option>
                ))}
              </select>
              <button
                className="primary login-submit"
                onClick={() => setActiveId(chosen)}
              >
                Jatka demoon
              </button>
              <div className="login-info">
                <Sparkles size={18} />
                <span>
                  Demoon ei tarvita salasanaa. Käyttäjät ja roolit ovat
                  kuvitteellisia.
                </span>
              </div>
              <details className="demo-guide">
                <summary>Näin kokeilet demoa</summary>
                <ol>
                  <li>
                    Jatka oletusvalitulla työnjohtajalla ja kirjaa poissaolo.
                  </li>
                  <li>Vertaa sijaisia ja vahvista käynneille tekijät.</li>
                  <li>
                    Kokeile asiakkaan hyväksyntää, kumoamista ja demon
                    palautusta.
                  </li>
                </ol>
              </details>
            </section>
          </div>
          <div className="login-footer">
            ✳ Pieniä ratkaisuja, sujuvampia päiviä.
          </div>
        </main>
      </div>
    );
  return (
    <App
      key={active.id}
      user={active}
      users={users}
      visits={visits}
      setVisits={setVisits}
      absent={absent}
      setAbsent={setAbsent}
      access={access}
      setAccess={setAccess}
      history={history}
      setHistory={setHistory}
      onUsersChange={setUsers}
      onLogout={() => setActiveId(null)}
    />
  );
}
