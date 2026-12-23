import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { BookOpen, Cloud, GraduationCap } from "lucide-react";
import Student from "./student";
import { android, hasRecords, startFresh } from "./store";
function Launcher() {
  const [welcome, setWelcome] = useState(!!android),
    [form, show] = useState(false);
  if (!welcome) return <Student />;
  const exists = hasRecords();
  return (
    <div className="app start">
      <section className="card">
        <div className="hero">
          <div className="heroText">
            <img alt="" src="/favicon.svg" width={50} />
            <h1>StudentOS</h1>
            <p>Your semester, in one place.</p>
          </div>
        </div>
        <div className="pad">
          {form ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget);
                startFresh(
                  String(d.get("name")).trim() || "Student",
                  String(d.get("course")).trim() || "My course",
                  String(d.get("term")).trim() || "Semester 1",
                );
                setWelcome(false);
              }}
            >
              <h3>New offline workspace</h3>
              <label>
                Your first name
                <input name="name" placeholder="Student" maxLength={40} />
              </label>
              <label>
                Degree or course
                <input name="course" placeholder="My course" maxLength={70} />
              </label>
              <label>
                Current term
                <input name="term" placeholder="Semester 1" maxLength={40} />
              </label>
              <button type="submit" className="primary">
                Create workspace
              </button>
              <button type="button" className="btn" onClick={() => show(false)}>
                Back
              </button>
            </form>
          ) : (
            <>
              {android?.hasAccount() && (
                <>
                  <button
                    className="primary"
                    onClick={() => android?.openAccount()}
                  >
                    <Cloud />
                    Open synced workspace
                  </button>
                  <p>
                    Opens the private web app in your browser. Use the same
                    account as your laptop.
                  </p>
                </>
              )}
              <button
                className={android?.hasAccount() ? "btn" : "primary"}
                onClick={() => (exists ? setWelcome(false) : show(true))}
              >
                <BookOpen />
                {exists ? "Continue offline" : "Start offline"}
              </button>
              <p>
                Stored separately on this phone. Export records before
                uninstalling or clearing app data.
              </p>
              {!exists && (
                <button className="link" onClick={() => setWelcome(false)}>
                  <GraduationCap />
                  Try sample semester
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<Launcher />);
if (!android && location.protocol === "https:" && "serviceWorker" in navigator)
  navigator.serviceWorker.register("./sw.js").catch(() => {});
