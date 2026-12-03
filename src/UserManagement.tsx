import type { ReactNode } from "react";
import { Sparkles, Users } from "lucide-react";
import type { DemoUser, Role } from "./demoData";

export function UserManagement({
  user,
  users,
  onUsersChange,
  header,
}: {
  user: DemoUser;
  users: DemoUser[];
  onUsersChange: (users: DemoUser[]) => void;
  header: ReactNode;
}) {
  return (
    <>
      {header}
      <main className="secondary-main">
        <div className="breadcrumbs">
          Hallinta <span>/</span> Käyttäjät
        </div>
        <div className="secondary-heading">
          <div className="eyebrow">
            <Users size={15} /> DEMON HALLINTA
          </div>
          <h1>
            Käyttäjät ja roolit<span>.</span>
          </h1>
          <p>
            Muokkaa kuvitteellisten käyttäjien rooleja ja kokeile eri näkymiä.
          </p>
        </div>
        <section className="card user-management">
          <div className="label">KÄYTTÄJÄT</div>
          <h2>
            Demokäyttäjät{" "}
            <span className="count">{users.length} käyttäjää</span>
          </h2>
          <p>
            Roolimuutos vaikuttaa käyttäjän demonäkymään seuraavalla
            kirjautumisella.
          </p>
          <div className="user-list">
            {users.map((item) => (
              <div className="user-row" key={item.id}>
                <div className="person-avatar">{item.name[0]}</div>
                <div className="user-name">
                  <strong>{item.name}</strong>
                  <small>
                    {item.id === user.id ? "Oma käyttäjä" : "Demokäyttäjä"}
                  </small>
                </div>
                <label className="role-field">
                  <span className="sr-only">{item.name}: rooli</span>
                  <select
                    value={item.role}
                    disabled={item.id === user.id}
                    onChange={(event) =>
                      onUsersChange(
                        users.map((u) =>
                          u.id === item.id
                            ? { ...u, role: event.target.value as Role }
                            : u,
                        ),
                      )
                    }
                  >
                    <option>Ylläpitäjä</option>
                    <option>Työnjohtaja</option>
                    <option>Siivooja</option>
                  </select>
                </label>
              </div>
            ))}
          </div>
          <div className="login-info">
            <Sparkles size={18} />
            <span>
              Roolit ovat vain tätä demoa varten. Oman ylläpitäjäroolin voi
              säilyttää, jotta hallintaan pääsee takaisin.
            </span>
          </div>
        </section>
      </main>
    </>
  );
}
