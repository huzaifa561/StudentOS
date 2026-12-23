import React, { useRef, useState, useEffect } from "react";
import {
  CalendarRange,
  ChevronDown,
  ChevronRight,
  Plus,
  Printer,
  Archive,
  History,
  PenLine,
  X,
  Download,
  TriangleAlert,
  Trash2,
  GraduationCap,
} from "lucide-react";
import type { Item } from "./model";
import { uid, nice, clock, days } from "./model";
import {
  categories,
  allKinds,
  grade,
  has,
  pct,
  minutes,
  nextTerm,
  inTerm,
  stats,
  rollover,
  validateTerm,
} from "./semesters";
import type { EndChoice } from "./semesters";

type Props = {
  spaces: Item[];
  rows: Item[];
  current: string;
  change: (...r: Item[]) => void;
  tell: (s: string) => void;
  download: (r: Item) => void;
  openSubject: (id: string) => void;
  activeTimer: string;
  resetTimer: () => void;
};
const numberText = (v: any) => (has(v) ? String(v) : "");
const score = (e: Item) =>
  has(e.earned)
    ? e.earned + (has(e.maximum) ? " / " + e.maximum : "")
    : "Pending";
function resultStatus(h: Item) {
  return !h
    ? "Active"
    : has(h.sgpa) && has(h.cgpa)
      ? "Archived"
      : "Awaiting results";
}
const label = (r: Item) => r.title || r.filename || r.kind;
const paperStats = (s: ReturnType<typeof stats>["subjects"][number]) => {
  const e = s.exams;
  if (!e.length) return "—";
  if (e.length === 1) return score(e[0]);
  return e.filter((x) => has(x.earned)).length + " / " + e.length + " scored";
};
function defaultChoice(w: Item): EndChoice {
  const name = w.term || "Semester 1",
    next = nextTerm(name);
  return {
    title: name,
    next: next === name ? "" : next,
    sgpa: "",
    cgpa: "",
    keep: [...allKinds],
    tasks: [],
    retakes: [],
    credits: "",
    useResult: false,
  };
}
const stateText = (choice: EndChoice) =>
  has(choice.sgpa) && has(choice.cgpa) ? "Archived" : "Awaiting results";
export default function Insights(props: Props) {
  const [spaceId, setSpace] = useState(props.spaces[0].id);
  const w = props.spaces.find((x) => x.id === spaceId) || props.spaces[0];
  return (
    <div className="insights">
      {props.spaces.length > 1 && (
        <label className="insWorkspace">
          Workspace
          <select value={w.id} onChange={(e) => setSpace(e.target.value)}>
            {props.spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
      )}
      <WorkspaceReport {...props} w={w} key={w.id} />
    </div>
  );
}
function WorkspaceReport({
  w,
  rows,
  current,
  change,
  tell,
  download,
  openSubject,
  activeTimer,
  resetTimer,
}: Props & { w: Item }) {
  const [selected, select] = useState(""),
    [mode, setMode] = useState(""),
    [choice, C] = useState<EndChoice>(() => defaultChoice(w)),
    [draft, setDraft] = useState<Record<string, Item>>({}),
    [msg, warn] = useState(""),
    [accepted, agree] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    reviewed = useRef("");
  const history = rows
    .filter((x) => x.kind === "Semester" && x.w === w.id && !x.deleted)
    .sort((a, b) =>
      a.title.localeCompare(b.title, undefined, { numeric: true }),
    );
  const h = history.find((r) => r.id === selected);
  const currentRows = inTerm(rows, w.id);
  const group = h
    ? rows.filter((x) => x.w === w.id && x.archive === h.id && !x.deleted)
    : currentRows;
  const report = stats(group);
  const name = h?.title || w.term || "Current semester",
    scale = +(h?.scale || w.scale);
  const kept = (kind: string) => !h || (!h.manual && h.keep.includes(kind));
  const sample = h ? h.example : group.some((x) => x.sample);
  const pending = report.tasks.filter((x) => !x.done);
  const ended = !!h,
    hasGrades = has(h?.sgpa) || has(report.sgpa);
  const own = report.subjects.map((x) => x.s.id);
  const remaining = group.filter(
    (r) => !r.sub && ["Task", "Exam", "Session"].includes(r.kind),
  );
  const toggle = (list: string[], key: string) =>
    list.includes(key) ? list.filter((v) => v !== key) : [...list, key];
  const issue = (message: string) => {
    warn(message);
    return false;
  };
  const update = (values: Partial<EndChoice>) => {
    C((before) => ({ ...before, ...values }));
    warn("");
    agree(false);
  };
  const editRow = (r: Item, patch: any) =>
    setDraft((old) => ({ ...old, [r.id]: { ...(old[r.id] || r), ...patch } }));
  const discarded = group.filter(
    (r) => r.kind !== "Subject" && !choice.keep.includes(r.kind),
  );
  const excluded = categories
    .filter(([k]) => !choice.keep.includes(k))
    .map(([, v]) => v);
  const mixedTerms = Array.from(
    new Set(
      report.subjects.map((x) => x.s.term).filter((t) => t && t !== w.term),
    ),
  );
  useEffect(() => {
    if (mode) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    } else dialog.current?.close();
  }, [mode]);
  const close = () => {
    setMode("");
    warn("");
    agree(false);
  };
  function show(id: string) {
    select(id);
    window.scrollTo(0, 0);
  }
  function open(type: string) {
    const initial = defaultChoice(w);
    if (type === "past") initial.title = "";
    if (type === "results" && h) {
      initial.title = h.title;
      initial.sgpa = numberText(h.sgpa);
      initial.cgpa = numberText(h.cgpa);
    }
    C(initial);
    setDraft({});
    warn("");
    agree(false);
    setMode(type);
  }
  function save(e: React.FormEvent) {
    e.preventDefault();
    const closing = mode === "end" || mode === "confirm";
    const invalid = validateTerm(
      choice.title,
      history,
      mode === "results" ? selected : "",
      closing ? choice.next : w.term || "",
    );
    if (invalid) return issue(invalid);
    if (closing) {
      const problem = validateTerm(choice.next, history, "", choice.title);
      if (problem) return issue("Next semester · " + problem);
      if (activeTimer && own.includes(activeTimer))
        return issue(
          "Finish your current study session before ending this semester.",
        );
      const version = [
        w.id,
        w.stamp,
        ...currentRows.map((r) => r.id + ":" + r.stamp).sort(),
      ].join("|");
      if (mode === "end") {
        reviewed.current = version;
        setMode("confirm");
        return;
      }
      if (version !== reviewed.current) {
        agree(false);
        return issue("Your records changed. Go back to review them again.");
      }
      if (!accepted)
        return issue("Confirm that you have reviewed the archive choices.");
      const id = uid();
      const writes = rollover(w, rows, choice, id, current, uid);
      if (own.includes(activeTimer)) resetTimer();
      change(...writes);
      close();
      show(id);
      tell("Semester saved. " + choice.next + " is active.");
      return;
    }
    if (!has(choice.sgpa) && !has(choice.cgpa) && mode === "past")
      return issue("Enter your SGPA, CGPA or both.");
    if (mode === "results" && !h)
      return issue("Reopen this semester and try again.");
    const record: Item = {
      ...(mode === "results"
        ? h
        : {
            kind: "Semester",
            w: w.id,
            id: uid(),
            manual: true,
            scale,
            keep: [],
          }),
      title: choice.title.trim(),
      sgpa: choice.sgpa,
      cgpa: choice.cgpa,
    } as Item;
    for (const row of Object.values(draft)) {
      if (
        row.kind === "Exam" &&
        has(row.earned) &&
        (!has(row.maximum) || +row.earned > +row.maximum)
      )
        return issue("Check the maximum marks for " + row.title + ".");
    }
    const writes = [record, ...Object.values(draft)];
    if (
      h &&
      mode === "results" &&
      choice.useResult &&
      has(choice.cgpa) &&
      w.latestTerm === h.id &&
      +choice.credits > 0
    )
      writes.push({
        ...w,
        points: +choice.cgpa,
        credits: +choice.credits,
        exampleGrades: false,
      });
    change(...writes);
    close();
    show(record.id);
    tell("Results saved");
  }
  const setList = (key: "tasks" | "retakes" | "keep", id: string) =>
    update({ [key]: toggle(choice[key], id) });
  const number = (
    name: string,
    value: any,
    onChange: (v: string) => void,
    max = scale,
    min = 0,
    required = false,
  ) => (
    <label>
      {name}
      <input
        aria-label={name}
        value={numberText(value)}
        placeholder="—"
        min={min}
        max={max}
        step="0.01"
        type="number"
        inputMode="decimal"
        onChange={(e) => onChange(e.target.value)}
        required={required}
      />
    </label>
  );
  const gpaFields = (
    <div className="fields">
      {number("SGPA", choice.sgpa, (v) => update({ sgpa: v }))}
      {number("CGPA", choice.cgpa, (v) =>
        update({ cgpa: v, useResult: has(v) && choice.useResult }),
      )}
    </div>
  );
  const simulatorOption = has(choice.cgpa) &&
    (mode === "end" || (mode === "results" && w.latestTerm === h?.id)) && (
      <>
        <label className="inline">
          <input
            type="checkbox"
            checked={choice.useResult}
            onChange={() => update({ useResult: !choice.useResult })}
          />
          Use this CGPA as the simulator’s starting point
        </label>
        {choice.useResult &&
          number(
            "Total credits counted in this CGPA",
            choice.credits,
            (v) => update({ credits: v }),
            10000,
            1,
            true,
          )}
      </>
    );
  function examLine(e: Item) {
    return (
      <div key={e.id} className="insLine">
        <span>
          {e.title}
          <small>
            {nice(e.date)} {e.room && " · " + e.room}
          </small>
        </span>
        <b>{score(e)}</b>
      </div>
    );
  }
  const taskLine = (r: Item) => (
    <div key={r.id} className="insLine">
      <span>{r.title}</span>
      <small>{r.done ? "Completed" : "Unfinished"}</small>
    </div>
  );
  function detailRows(x: (typeof report.subjects)[number]) {
    const { s, exams, materials, marks, tasks, classes } = x;
    const notes = kept("Material") && s.body;
    return (
      <div className="insDetail">
        <div className="line">
          <span>
            {[
              s.code,
              s.teacher,
              s.credits + " credits",
              s.previousSemester ? "Repeat from " + s.previousSemester : "",
              kept("Mark") && x.total
                ? x.yes + " of " + x.total + " attended"
                : "",
              x.minutes ? minutes(x.minutes) + " studied" : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </span>
          {!h && (
            <button className="link" onClick={() => openSubject(s.id)}>
              Open subject
            </button>
          )}
        </div>
        {exams.length > 0 && (
          <div>
            <h4>Exams</h4>
            {exams.map(examLine)}
          </div>
        )}
        {notes && (
          <div>
            <h4>Notes</h4>
            <div className="preserve">{s.body}</div>
          </div>
        )}
        {!!materials.length && (
          <div>
            <h4>Library</h4>
            {materials.map((r) => (
              <div key={r.id} className="insLine">
                <div>
                  <b>{label(r)}</b>
                  {r.body && <p className="preserve">{r.body}</p>}
                </div>
                {r.url && (
                  <a rel="noreferrer" target="_blank" href={r.url}>
                    Open
                  </a>
                )}
                {r.fileId && (
                  <button className="link" onClick={() => download(r)}>
                    <Download />
                    Download
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {!!tasks.length && (
          <div>
            <h4>Tasks</h4>
            {tasks.map(taskLine)}
          </div>
        )}
        {!!classes.length && (
          <details>
            <summary>Timetable · {classes.length}</summary>
            {classes.map((c) => (
              <div key={c.id} className="insLine">
                {c.repeat === "Weekly"
                  ? c.weekdays.map((n: number) => days[n]).join(", ")
                  : nice(c.date)}{" "}
                · {clock(c.time)} – {clock(c.end)} {c.room}
              </div>
            ))}
          </details>
        )}
        {!!marks.length && (
          <details>
            <summary>Attendance log · {marks.length}</summary>
            {marks
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((r) => (
                <div className="insLine" key={r.id}>
                  {nice(r.date)}
                  <span>{r.state}</span>
                </div>
              ))}
          </details>
        )}
      </div>
    );
  }
  const metric = (key: string, value: string, hint: string) => (
    <div className="insMetric">
      <span>{key}</span>
      <strong>{value}</strong>
      <small>{hint}</small>
    </div>
  );
  const status = h ? resultStatus(h) : "Active";
  const estimated = !has(h?.sgpa) && hasGrades;
  const detailed = !h?.manual;
  const draftStats = stats(group.map((r) => draft[r.id] || r));
  return (
    <>
      <div className="insActions">
        <select
          aria-label="View semester"
          value={h?.id || ""}
          onChange={(e) => show(e.target.value)}
        >
          <option value="">{w.term || "Current semester"} · Active</option>
          {history.map((p) => (
            <option key={p.id} value={p.id}>
              {p.title} · {resultStatus(p)}
            </option>
          ))}
        </select>
        <span className="grow" />
        <button className="btn" onClick={() => open("past")}>
          <Plus />
          Past semester
        </button>
        {h ? (
          <button className="primary" onClick={() => open("results")}>
            <PenLine />
            Edit results
          </button>
        ) : (
          <button className="primary" onClick={() => open("end")}>
            <Archive size={17} />
            End semester
          </button>
        )}
      </div>
      <article
        className="insSheet"
        style={
          {
            "--printZoom": Math.min(
              1,
              970 / (365 + report.subjects.length * 46),
            ),
          } as React.CSSProperties
        }
      >
        <div className="insBanner">
          <svg
            viewBox="0 0 400 190"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            {Array.from({ length: 22 }, (_, i) => (
              <ellipse
                key={i}
                cx={304 + i * 1.6}
                cy={140 - i * 2}
                rx={137 + i * 5}
                ry={52 + i * 0.9}
                transform={"rotate(" + (-28 - i * 2) + " 304 140)"}
                fill="none"
                stroke="#96b7ff"
                strokeOpacity=".32"
              />
            ))}
          </svg>
          <div>
            <span className="insEyebrow">
              <GraduationCap size={18} />
              Semester report
            </span>
            <h2>{name}</h2>
            <div className="insSubtitle">
              {h?.degree || w.title}
              {(h?.org || w.org) && " · " + (h?.org || w.org)}
              {h?.ended ? " · Ended " + nice(h.ended, true) : ""}
            </div>
          </div>
          <div className="insStatus">
            {status}
            {sample ? " · Sample data" : ""}
          </div>
        </div>
        <div className="insMetrics">
          {metric(
            "SGPA",
            grade(has(h?.sgpa) ? h?.sgpa : report.sgpa),
            estimated
              ? "Credit-weighted estimate"
              : has(h?.sgpa)
                ? "Out of " + scale
                : detailed && report.subjects.length
                  ? report.graded + " of " + report.subjects.length + " graded"
                  : "No result entered",
          )}
          {metric(
            "CGPA",
            grade(h?.cgpa),
            has(h?.cgpa)
              ? "Out of " + scale
              : !ended && +w.credits
                ? "Previous " + grade(w.points)
                : "No result entered",
          )}
          {kept("Mark") &&
            metric(
              "Attendance",
              pct(report.yes, report.total),
              report.total
                ? report.yes + " of " + report.total + " classes"
                : "No classes logged",
            )}
          {kept("Task") &&
            metric(
              "Tasks",
              report.completed + " / " + report.tasks.length,
              "Completed",
            )}
          {kept("Session") &&
            report.minutes > 0 &&
            metric("Study time", minutes(report.minutes), "Logged sessions")}
        </div>
        {detailed ? (
          <>
            <div className="insPanelTitle">
              <h3>Subject results</h3>
              <span>
                {report.subjects.length} subjects · {report.credits} credits
              </span>
            </div>
            {report.subjects.length ? (
              <div className="insTable">
                <div className="insHead insGrid">
                  <span>Subject</span>
                  <span>Attendance</span>
                  <span>Exam marks</span>
                  <span>Grade pts</span>
                  <i />
                </div>
                {report.subjects.map((x) => (
                  <details className="insPaper" key={x.s.id}>
                    <summary className="insGrid">
                      <span>
                        <i className="dot" style={{ background: x.s.color }} />
                        {x.s.title}
                      </span>
                      <span>{kept("Mark") ? pct(x.yes, x.total) : "—"}</span>
                      <span>{paperStats(x)}</span>
                      <strong>{has(x.s.grade) ? +x.s.grade : "—"}</strong>
                      <ChevronDown size={16} />
                    </summary>
                    {detailRows(x)}
                  </details>
                ))}
              </div>
            ) : (
              <div className="empty">
                No subjects recorded for this semester.
              </div>
            )}
            {remaining.length > 0 && (
              <details className="insExtra">
                <summary>Other coursework · {remaining.length}</summary>
                {remaining.map((r) =>
                  r.kind === "Exam" ? (
                    examLine(r)
                  ) : r.kind === "Task" ? (
                    taskLine(r)
                  ) : (
                    <div className="insLine" key={r.id}>
                      {nice(r.date)} · {minutes(+r.minutes)}
                    </div>
                  ),
                )}
              </details>
            )}
          </>
        ) : (
          <p className="insManual">
            This past semester contains only the results you entered.
          </p>
        )}
        <div className="insFooter">
          <span>
            {detailed
              ? [
                  kept("Exam") ? report.exams.length + " exams" : "",
                  kept("Material")
                    ? report.materials.length + " materials"
                    : "",
                  estimated ? "SGPA estimated from subject credits" : "",
                ]
                  .filter(Boolean)
                  .join(" · ")
              : "Grade history"}
          </span>
          <button
            className="link"
            onClick={() =>
              (window as any).StudentDevice
                ? (window as any).StudentDevice.printReport()
                : window.print()
            }
          >
            <Printer />
            Print / Save PDF
          </button>
        </div>
      </article>
      {h && (
        <button className="link returnTerm" onClick={() => show("")}>
          <CalendarRange />
          Back to active semester
        </button>
      )}
      <section className="card insHistory">
        <div className="cardhead">
          <History size={18} />
          <h3>Semester history</h3>
        </div>
        {history.length ? (
          history.map((x) => (
            <button
              key={x.id}
              onClick={() => show(x.id)}
              className={"row " + (selected === x.id ? "isCurrent" : "")}
            >
              <div className="grow">
                <b>{x.title}</b>
                <small>
                  {resultStatus(x)}
                  {x.manual ? " · Grades only" : ""}
                </small>
              </div>
              <span>
                SGPA <strong>{grade(x.sgpa)}</strong>
              </span>
              <span>
                CGPA <strong>{grade(x.cgpa)}</strong>
              </span>
              <ChevronRight size={16} />
            </button>
          ))
        ) : (
          <div className="insNone">
            <p>
              Bring earlier semesters into your history with just SGPA and CGPA.
            </p>
            <button className="link" onClick={() => open("past")}>
              <Plus />
              Add past semester
            </button>
          </div>
        )}
      </section>

      <dialog className="termDialog" ref={dialog} onCancel={close}>
        {mode && (
          <form className="inside" onSubmit={save} key={mode}>
            <div className="dialoghead">
              <h3 className="grow">
                {mode === "past"
                  ? "Add past semester"
                  : mode === "results"
                    ? "Edit results"
                    : mode === "confirm"
                      ? "Review semester changes"
                      : "End semester"}
              </h3>
              <button
                type="button"
                className="ico"
                aria-label="Close"
                onClick={close}
              >
                <X />
              </button>
            </div>
            {mode !== "confirm" ? (
              <>
                <p>
                  {w.title} · Grade scale out of {scale}
                </p>
                <div className={mode === "end" ? "fields" : ""}>
                  <label>
                    Semester name
                    <input
                      autoFocus
                      required
                      value={choice.title}
                      maxLength={60}
                      onChange={(e) => update({ title: e.target.value })}
                      placeholder="Semester I"
                    />
                  </label>
                  {mode === "end" && (
                    <label>
                      New semester
                      <input
                        required
                        value={choice.next}
                        maxLength={60}
                        onChange={(e) => update({ next: e.target.value })}
                        placeholder="Semester VII"
                      />
                    </label>
                  )}
                </div>
                {gpaFields}
                <small>
                  {mode === "past"
                    ? "Enter either score or both. This entry has no subject records."
                    : "Leave missing scores blank. You can add them later from Edit results."}
                </small>
                {simulatorOption}
                {mode === "end" && (
                  <>
                    <h3>What should Insights keep?</h3>
                    <p>
                      Subject names, credits, grade points and semester scores
                      always stay. Personal entries, goals and Brain Dump stay
                      active.
                    </p>
                    {categories.map(([k, v]) => (
                      <label className="insCheck" key={k}>
                        <input
                          type="checkbox"
                          checked={choice.keep.includes(k)}
                          onChange={() => setList("keep", k)}
                        />
                        {v}
                      </label>
                    ))}
                    {mixedTerms.length > 0 && (
                      <p className="insWarn">
                        This closes all active subjects in {w.title}, including
                        ones labelled {mixedTerms.join(", ")}.
                      </p>
                    )}
                    {!!pending.length && (
                      <details>
                        <summary>
                          Copy unfinished tasks to the next inbox (
                          {choice.tasks.length}/{pending.length})
                        </summary>
                        <small>
                          Copies have no due date. They link to a repeated
                          subject if selected.
                        </small>
                        {pending.map((t) => (
                          <label className="insCheck" key={t.id}>
                            <input
                              type="checkbox"
                              checked={choice.tasks.includes(t.id)}
                              onChange={() => setList("tasks", t.id)}
                            />
                            {t.title}
                          </label>
                        ))}
                      </details>
                    )}
                    {!!own.length && (
                      <details>
                        <summary>
                          Repeat subjects next semester ({choice.retakes.length}
                          )
                        </summary>
                        <small>
                          Start a linked attempt with fresh attendance and
                          grades.
                        </small>
                        {report.subjects.map(({ s }) => (
                          <label className="insCheck" key={s.id}>
                            <input
                              type="checkbox"
                              checked={choice.retakes.includes(s.id)}
                              onChange={() => setList("retakes", s.id)}
                            />
                            {s.title}
                          </label>
                        ))}
                      </details>
                    )}
                  </>
                )}
                {mode === "results" && h && !h.manual && (
                  <>
                    {has(draftStats.sgpa) && (
                      <small>
                        Credit-weighted SGPA estimate · {grade(draftStats.sgpa)}
                      </small>
                    )}
                    {group
                      .filter((r) => ["Exam", "Subject"].includes(r.kind))
                      .sort((a, b) => b.kind.localeCompare(a.kind))
                      .map((row) => {
                        const r = draft[row.id] || row;
                        return (
                          <div key={r.id} className="insScore">
                            <div>
                              <b>{r.title}</b>
                              {r.kind === "Exam" && (
                                <small>
                                  {[
                                    report.subjects.find(
                                      (x) => x.s.id === r.sub,
                                    )?.s.title,
                                    nice(r.date),
                                  ]
                                    .filter(Boolean)
                                    .join(" · ")}
                                </small>
                              )}
                            </div>
                            {r.kind === "Subject" ? (
                              number("Grade points", r.grade, (v) =>
                                editRow(row, { grade: v }),
                              )
                            ) : (
                              <div className="fields">
                                {number(
                                  "Marks earned",
                                  r.earned,
                                  (v) => editRow(row, { earned: v }),
                                  10000,
                                )}
                                {number(
                                  "Maximum marks",
                                  r.maximum,
                                  (v) => editRow(row, { maximum: v }),
                                  10000,
                                  1,
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </>
                )}
              </>
            ) : (
              <>
                <p>
                  {w.title} · {choice.title} will move to Insights as{" "}
                  <b>{stateText(choice)}</b>
                </p>
                <div className="insReview">
                  <span>New semester</span>
                  <strong>{choice.next}</strong>
                  <span>Subjects closing</span>
                  <strong>{own.length}</strong>
                  <span>Subjects repeated</span>
                  <strong>{choice.retakes.length}</strong>
                  <span>Tasks copied</span>
                  <strong>{choice.tasks.length}</strong>
                </div>
                <p>
                  Old classes, tasks and reminders will leave the active
                  dashboard.{" "}
                  {choice.useResult
                    ? "The simulator will use your new CGPA and credits."
                    : "Your simulator starting values will stay unchanged."}
                </p>
                {excluded.length ? (
                  <div className="insWarn">
                    <TriangleAlert size={18} />{" "}
                    <strong>Excluded data will be deleted</strong>
                    <p>
                      {excluded.join(", ")}. This removes {discarded.length}{" "}
                      entries and any associated details
                      {!choice.keep.includes("Material")
                        ? ", including uploaded files and subject notes"
                        : ""}
                      . Save copies first.
                    </p>
                  </div>
                ) : (
                  <p>All academic records will stay available in the report.</p>
                )}
                <label className="inline">
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={() => {
                      agree(!accepted);
                      warn("");
                    }}
                  />
                  I understand that closing this semester
                  {excluded.length ? " and deleting excluded data" : ""} cannot
                  be undone.
                </label>
              </>
            )}
            {msg && (
              <p role="alert" className="warning">
                {msg}
              </p>
            )}
            <div className="actions">
              {mode === "results" && h?.manual && (
                <button
                  type="button"
                  title="Remove history entry"
                  aria-label="Remove history entry"
                  className="ico"
                  onClick={() => {
                    if (
                      confirm("Remove the grade entry for " + h.title + "?")
                    ) {
                      change({ id: h.id, kind: h.kind, deleted: true });
                      close();
                      show("");
                    }
                  }}
                >
                  <Trash2 />
                </button>
              )}
              <span className="grow" />
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (mode === "confirm") {
                    setMode("end");
                    agree(false);
                    warn("");
                  } else close();
                }}
              >
                {mode === "confirm" ? "Back" : "Cancel"}
              </button>
              <button
                className="primary"
                disabled={mode === "confirm" && !accepted}
              >
                {mode === "end"
                  ? "Review changes"
                  : mode === "confirm"
                    ? "End semester"
                    : "Save results"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
