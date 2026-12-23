import React, { useEffect, useState, useRef } from "react";
import {
  BookOpen,
  House,
  ListChecks,
  CalendarDays,
  GraduationCap,
  ClipboardCheck,
  FolderOpen,
  FileText,
  ChartNoAxesCombined,
  Target,
  Brain,
  Timer,
  Settings,
  Plus,
  Bell,
  Search,
  PanelLeft,
  ChevronsUpDown,
  ChevronRight,
  ChevronLeft,
  Check,
  Clock3,
  MapPin,
  X,
  SlidersHorizontal,
  GripVertical,
  Trash2,
  PenLine,
  CloudCheck,
  CloudOff,
  CalendarClock,
  Layers3,
  CheckCircle2,
  Sun,
  Moon,
  CalendarCheck,
  ArrowUp,
  ArrowDown,
  Download,
  Pin,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Ellipsis,
  LayoutGrid,
  Menu,
  UserRound,
  BookMarked,
  Sparkles,
  AlarmClock,
  Link2,
  TriangleAlert,
  Palette,
  Folder,
  LibraryBig,
  NotebookPen,
  ChartPie,
  Copy,
  RefreshCw,
} from "lucide-react";
import {
  Item,
  Data,
  uid,
  day,
  dateOf,
  nice,
  clock,
  days,
  colors,
  diff,
  attendance,
  forecast,
  occurs,
  conflicts,
  widgets,
  defaultLayout,
  features,
  base,
  initial,
} from "./model";
import { asset, saveFile, useRecords, android } from "./store";
import Insights from "./insights";
import { activeRows } from "./semesters";
const icons: Record<string, any> = {
  Today: House,
  Planner: ListChecks,
  Goals: Target,
  Subjects: BookOpen,
  Timetable: CalendarDays,
  Attendance: ClipboardCheck,
  Library: LibraryBig,
  Exams: FileText,
  Simulator: ChartNoAxesCombined,
  Insights: ChartPie,
  "Brain Dump": Brain,
  Focus: Timer,
  Settings,
  Schedule: CalendarDays,
  Tasks: ListChecks,
  "Upcoming exams": CalendarClock,
  Calendar: CalendarDays,
  "Recent materials": FolderOpen,
  "Quick actions": Layers3,
  "Upcoming classes": CalendarClock,
  Performance: ChartPie,
  "Quick notes": NotebookPen,
  Class: GraduationCap,
  Subject: BookOpen,
  Task: ListChecks,
  Exam: FileText,
  Material: FolderOpen,
  Goal: Target,
  Thought: Brain,
  Workspace: Layers3,
  Session: Timer,
};
const sections = ["Today", "Planner", "Goals", ...features];
const targets: Record<string, string> = {
  Schedule: "Timetable",
  Tasks: "Planner",
  "Upcoming exams": "Exams",
  Calendar: "Planner",
  "Recent materials": "Library",
  "Quick actions": "Add",
  "Upcoming classes": "Timetable",
  Performance: "Simulator",
  "Quick notes": "Brain Dump",
};
const labels: Record<string, string> = {
  Schedule: "Today’s schedule",
  Tasks: "My tasks",
  Attendance: "Attendance",
  Goals: "My goals",
  Focus: "Focus timer",
};
const symbol = (s: string, size = 19) => {
  const I = icons[s] || BookOpen;
  return <I size={size} />;
};
const byTime = (a: Item, b: Item) =>
  String(a.time || "").localeCompare(b.time || "");
const byDate = (a: Item, b: Item) =>
  String(a.date || "9999").localeCompare(b.date || "9999") || byTime(a, b);
const progress = (r: Item) =>
  r.done
    ? 100
    : r.items?.length
      ? Math.round(
          (100 * r.items.filter((i: any) => i.done).length) / r.items.length,
        )
      : 0;
const markKey = (id: string, d: string) => "log_" + id + "_" + d;
const duration = (n: number) =>
  Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
const cls = (a: string, b: boolean) => (b ? a : "");
const off = (r: Item) => ({ id: r.id, kind: r.kind, deleted: true });
const today = () => day();
const markColors: Record<string, string> = {
  Present: colors[2],
  Absent: "#fe818b",
  Cancelled: colors[3],
};
const units = [
  "Task",
  "Class",
  "Exam",
  "Subject",
  "Material",
  "Goal",
  "Thought",
  "Session",
];
const modules = [
  "Planner",
  "Timetable",
  "Exams",
  "Subjects",
  "Library",
  "Goals",
  "Brain Dump",
  "Focus",
];
function IconBtn({
  label,
  click,
  children,
}: {
  label: string;
  click: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={click}
      className="ico"
    >
      {children}
    </button>
  );
}
const btn = (
  text: string,
  fn: () => void,
  icon?: React.ReactNode,
  style = "btn",
) => (
  <button type="button" className={style} onClick={fn}>
    {icon}
    {text}
  </button>
);
function bar(v: number, color = "var(--accent)") {
  return (
    <div className="track">
      <i
        style={{
          width: Math.min(100, Math.max(0, v)) + "%",
          background: color,
        }}
      />
    </div>
  );
}
function Switch({
  value,
  onClick,
  title,
}: {
  value: boolean;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      className={"switch " + cls("on", value)}
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={title}
      onClick={onClick}
    >
      <i />
    </button>
  );
}
export default function Student() {
  const { owner, data, status, change, offline } = useRecords();
  const [page, setPage] = useState("Today"),
    [space, setSpace] = useState(""),
    [nav, setNav] = useState(false),
    [mini, setMini] = useState(false),
    [modal, M] = useState(""),
    [form, F] = useState<Item>({ id: "", kind: "" }),
    [query, Q] = useState(""),
    [view, V] = useState("All"),
    [detail, D] = useState(""),
    [date, B] = useState(today),
    [now, T] = useState(() => new Date()),
    [editing, E] = useState(false),
    [toast, N] = useState(""),
    [filter, H] = useState(""),
    [error, A] = useState(""),
    [saving, U] = useState(false),
    [file, P] = useState<File | null>(null),
    [scenario, S] = useState<any>({}),
    [small, setSmall] = useState(false),
    [drag, G] = useState(""),
    [notify, setNotify] = useState(false),
    [focus, Z] = useState<any>(null);
  const alertTimer = useRef<any>(null),
    dialog = useRef<HTMLDialogElement>(null);
  function tell(s: string) {
    N(s);
    clearTimeout(alertTimer.current);
    alertTimer.current = setTimeout(() => N(""), 3300);
  }
  const savedRows = Object.values(data).filter((r) => !r.deleted),
    all = activeRows(savedRows),
    prefs = data.preferences || (initial as Item),
    work = all
      .filter((x) => x.kind === "Workspace")
      .sort((a, b) =>
        a.id === "main"
          ? -1
          : b.id === "main"
            ? 1
            : a.title.localeCompare(b.title),
      );
  const w =
      data[space]?.kind === "Workspace" &&
      !data[space].deleted &&
      prefs.multiple
        ? data[space]
        : data.main || base("main", "My degree"),
    combined = !!(space === "all" && prefs.combined && prefs.multiple);
  const visible = (x: Item) =>
    !x.w || x.w === "personal" || x.w === w.id || combined;
  const records = all.filter(visible),
    list = (kind: string) => records.filter((x) => x.kind === kind);
  const enabled = (s: string) =>
    combined
      ? work.some((u) => !u.disabled?.includes(s))
      : !w.disabled?.includes(s);
  const current = day(now),
    time = now.toTimeString().slice(0, 5),
    subjects = list("Subject"),
    courses = list("Class"),
    tasks = list("Task").sort(byDate),
    goals = list("Goal").sort(byDate),
    exams = list("Exam").sort(byDate),
    materials = list("Material").sort(
      (a, b) => Number(!!b.pin) - Number(!!a.pin) || b.stamp - a.stamp,
    );
  const subject = (r: Item) =>
    data[r.sub] && !data[r.sub].deleted ? data[r.sub] : null;
  const title = (r: Item) => r.title || subject(r)?.title || r.kind;
  const spaceName = (r: Item) =>
    r.w === "personal" ? "Personal" : data[r.w]?.title;
  const actual = (s: Item) => {
    const marks = list("Mark").filter(
      (x) => x.sub === s.id && x.state !== "Cancelled",
    );
    const yes = +s.yes + marks.filter((x) => x.state === "Present").length,
      total = +s.total + marks.length,
      target = +(s.target || data[s.w]?.target || 75);
    return { yes, total, target, ...attendance(yes, total, target) };
  };
  const classes = (d: string) =>
    courses.filter((c) => occurs(c, d)).sort(byTime);
  const todayEvents = [
    ...(enabled("Timetable") ? classes(current) : []),
    ...(enabled("Exams") ? exams.filter((x) => x.date === current) : []),
  ].sort(byTime);
  const due = tasks
    .filter(
      (t) => t.date === current || (!t.done && t.date && t.date < current),
    )
    .sort((a, b) => Number(a.done) - Number(b.done));
  const sample = all.some((r) => r.sample);
  const layoutKey = (small ? "mobile" : "desktop") + (combined ? "All" : "");
  const layout: ReturnType<typeof defaultLayout> =
    w[layoutKey] || defaultLayout();
  const showWidgets = layout.filter((x) => enabled(targets[x.name] || x.name));
  const setLayout = (l: any) => change({ ...w, [layoutKey]: l });
  const setPref = (patch: any) => change({ ...prefs, ...patch });
  const update = (patch: any) => F((f) => ({ ...f, ...patch }));
  function close() {
    M("");
    A("");
    P(null);
  }
  function go(s: string, tab = "All", sub = "") {
    close();
    E(false);
    setNav(false);
    setPage(s);
    V(tab);
    D(sub);
    H("");
    Q("");
    B(current);
    S({});
    window.scrollTo(0, 0);
  }
  function popup(s: string, r?: Item) {
    if (r) F({ ...r });
    A("");
    P(null);
    Q("");
    M(s);
    setNav(false);
  }
  function choose(id: string) {
    setSpace(id);
    go("Today");
  }
  function edit(kind: string, r?: Item, patch: any = {}) {
    const sub =
      subjects.find((s) => s.id === (detail || filter))?.id || subjects[0]?.id;
    if (!r && ["Class", "Material"].includes(kind) && !sub) {
      tell("Add a subject first");
      edit("Subject");
      return;
    }
    const defaults: any = {
      id: uid(),
      kind,
      w:
        sub && ["Material", "Class", "Exam"].includes(kind)
          ? data[sub].w
          : detail && data[detail]
            ? data[detail].w
            : w.id,
      title: "",
      sub: ["Material", "Class", "Exam"].includes(kind)
        ? sub || ""
        : detail || "",
      date: ["Subject", "Material", "Thought", "Workspace"].includes(kind)
        ? ""
        : page === "Timetable" || view === "Calendar"
          ? date
          : current,
      items: [],
      priority: "Medium",
      type: kind === "Material" ? "Note" : "Task",
      repeat: kind === "Class" ? "Weekly" : "Never",
      weekdays: [dateOf(date).getDay()],
      time: kind === "Class" ? "09:00" : kind === "Exam" ? "10:00" : "",
      end: kind === "Class" ? "10:00" : kind === "Exam" ? "12:00" : "",
      color: colors[subjects.length % 6],
      credits: 4,
      yes: 0,
      total: 0,
      grade: "",
      term: w.term,
    };
    popup(
      "Edit",
      r || {
        ...(kind === "Workspace" ? base(defaults.id, "") : defaults),
        ...patch,
      },
    );
  }
  function show(r: Item) {
    if (r.kind === "Subject") go("Subjects", "All", r.id);
    else if (r.kind === "Class")
      popup("Class details", { ...r, on: r.on || current });
    else edit(r.kind, r);
  }
  function complete(r: Item) {
    const next: Item = { ...r, done: !r.done };
    if (!r.done && r.repeat && r.repeat !== "Never" && r.date && !r.nextId) {
      next.nextId = uid();
      change(next, {
        ...r,
        id: next.nextId,
        done: false,
        date: day(dateOf(r.date), r.repeat === "Daily" ? 1 : 7),
        items: r.items?.map((i: any) => ({ ...i, done: false })),
      });
    } else change(next);
  }
  function mark(r: Item, d: string, state: string) {
    const id = markKey(r.id, d);
    change({
      id,
      w: r.w,
      kind: "Mark",
      date: d,
      sub: r.sub,
      classId: r.id,
      state,
      deleted: data[id]?.state === state && !data[id].deleted,
      sample: r.sample,
    });
  }
  function logState(r: Item, d: string) {
    let x = data[markKey(r.id, d)];
    return x && !x.deleted ? x.state : "";
  }
  function resetSample() {
    const ids = all.filter(
      (x) =>
        x.sample &&
        !all.some((y) => !y.sample && (y.sub === x.id || y.classId === x.id)),
    );
    if (
      confirm(
        "Remove the example records? Subjects used by your own entries will stay.",
      )
    ) {
      change(
        ...ids.map(off),
        ...all
          .filter((r) => r.sample && !ids.includes(r))
          .map((r) => ({ ...r, sample: false })),
        ...(data.main.exampleGrades
          ? [{ ...data.main, points: 0, credits: 0, exampleGrades: false }]
          : []),
      );
      go("Today");
      tell("Example records cleared");
    }
  }
  function move(a: string, b: string) {
    const n = layout.slice(),
      from = n.findIndex((x) => x.name === a),
      to = n.findIndex((x) => x.name === b);
    if (from < 0 || to < 0) return;
    n.splice(to, 0, ...n.splice(from, 1));
    setLayout(n);
  }
  useEffect(() => {
    const size = () => setSmall(innerWidth <= 800);
    size();
    window.addEventListener("resize", size);
    setMini(localStorage.getItem("mini") === "1");
    setNotify(localStorage.getItem("alerts") === "yes");
    Z(JSON.parse(localStorage.getItem("timer") || "null"));
    const id = setInterval(() => T(new Date()), 1000);
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        popup("Search");
      }
      if (e.key === "Escape") setNav(false);
    };
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(id);
      window.removeEventListener("resize", size);
      window.removeEventListener("keydown", key);
    };
  }, []);
  useEffect(() => {
    if (modal) {
      dialog.current?.showModal();
      dialog.current?.scrollTo(0, 0);
    } else dialog.current?.close();
  }, [modal]);
  useEffect(() => {
    if (owner && prefs.multiple && !space && work.length > 1) M("Workspaces");
  }, [owner, !!prefs.multiple, work.length, space]);

  const alerts: {
    r: Item;
    text: string;
    when: string;
    id: string;
    trigger: number;
  }[] = [];
  const overlaps = all.filter((x) => ["Exam", "Class"].includes(x.kind));
  for (const r of all) {
    if (r.done || !["Task", "Class", "Goal", "Exam"].includes(r.kind)) continue;
    let lead = +(
      r.lead ||
      (r.kind === "Class" ? prefs.lead : prefs[r.kind.toLowerCase() + "Lead"])
    );
    if (lead < 0) continue;
    for (const d of r.kind === "Class"
      ? [current, day(now, 1), day(now, 2)].filter((d) => occurs(r, d))
      : [r.date]) {
      if (!d || logState(r, d) === "Cancelled") continue;
      const at = +new Date(d + "T" + (r.time || "18:00")),
        trigger = at - lead * 60000;
      if (at > +now - 86400000 && at < +now + 7 * 86400000)
        alerts.push({
          r,
          text: title(r),
          when: nice(d) + " · " + clock(r.time || "18:00"),
          trigger,
          id: r.id + d + at,
        });
    }
  }
  alerts.sort((a, b) => a.trigger - b.trigger);
  const quiet =
    prefs.quiet &&
    (prefs.quietFrom > prefs.quietTo
      ? time >= prefs.quietFrom || time < prefs.quietTo
      : time >= prefs.quietFrom && time < prefs.quietTo);
  useEffect(() => {
    if (!owner || quiet) return;
    for (const a of alerts) {
      if (a.r.sample) continue;
      const key = "notice" + owner + a.id,
        prev = localStorage.getItem(key);
      const target = prev ? +prev : a.trigger;
      if (!target || +now < target || +now - target > 3600000) continue;
      localStorage.setItem(key, "0");
      tell(a.text + " · " + a.when);
      if (
        notify &&
        "Notification" in window &&
        Notification.permission === "granted"
      ) {
        const opts = { body: a.when, tag: a.id };
        navigator.serviceWorker
          ?.getRegistration()
          .then((reg) =>
            reg
              ? reg.showNotification(a.text, opts)
              : void new Notification(a.text, opts),
          )
          .catch(() => {});
      }
    }
  }, [owner, time, quiet, notify, data]);
  const timer = focus || { type: "Pomodoro", minutes: 25, sub: "", elapsed: 0 };
  const elapsed =
    timer.elapsed + (timer.start ? Math.floor((+now - timer.start) / 1000) : 0);
  function setTimer(patch: any) {
    const v = { ...timer, ...patch };
    Z(v);
    localStorage.setItem("timer", JSON.stringify(v));
  }
  function finish() {
    if (elapsed > 0)
      change({
        id: uid(),
        kind: "Session",
        title: timer.type,
        w: data[timer.sub]?.w || w.id,
        sub: data[timer.sub]?.archive ? "" : timer.sub,
        date: current,
        minutes: Math.max(1, Math.round(elapsed / 60)),
      });
    setTimer({ start: null, elapsed: 0 });
    tell("Focus session saved");
  }
  useEffect(() => {
    if (
      owner &&
      timer.start &&
      timer.type !== "Stopwatch" &&
      elapsed >= timer.minutes * 60
    )
      finish();
  }, [elapsed, owner]);
  if (!owner)
    return (
      <div className="loading">
        <GraduationCap />
        StudentOS
      </div>
    );
  function reminderFile() {
    const line = (s: string) =>
      s.replace(/[\\,;]/g, (a) => "\\" + a).replace(/\r?\n/g, "\\n");
    const utc = (n: number) =>
      new Date(n).toISOString().replace(/[-:]|\.\d+/g, "");
    const events: string[] = [];
    for (const r of all.filter(
      (x) =>
        ["Task", "Class", "Exam", "Goal"].includes(x.kind) &&
        x.date &&
        !x.done &&
        !x.sample,
    )) {
      const dates =
        r.repeat === "Weekly" && r.kind === "Class"
          ? Array.from({ length: 180 }, (_, i) => day(now, i)).filter((d) =>
              occurs(r, d),
            )
          : [r.date];
      for (const d of dates) {
        const start = +new Date(d + "T" + (r.time || "18:00")),
          lead = +(
            r.lead ||
            (r.kind === "Class"
              ? prefs.lead
              : prefs[r.kind.toLowerCase() + "Lead"])
          );
        if (start < +now || logState(r, d) === "Cancelled") continue;
        events.push(
          "BEGIN:VEVENT",
          "UID:" + r.id + d + "@studentos",
          "DTSTAMP:" + utc(+now),
          "DTSTART:" + utc(start),
          "DTEND:" + utc(r.end ? +new Date(d + "T" + r.end) : start + 1800000),
          "SUMMARY:" + line(title(r)),
        );
        if (lead >= 0)
          events.push(
            "BEGIN:VALARM",
            "ACTION:DISPLAY",
            "DESCRIPTION:" + line(title(r)),
            "TRIGGER:-PT" + lead + "M",
            "END:VALARM",
          );
        events.push("END:VEVENT");
      }
    }
    if (!events.length) return tell("Add an upcoming event first");
    saveFile(
      new Blob(
        [
          [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//StudentOS//EN",
            ...events,
            "END:VCALENDAR",
            "",
          ].join("\r\n"),
        ],
        { type: "text/calendar" },
      ),
      "StudentOS.ics",
    );
  }
  const widget = (name: string, count = 5) => {
    switch (name) {
      case "Schedule":
        return schedule(todayEvents, current, count);
      case "Tasks":
        return taskList(due.slice(0, count));
      case "Attendance":
        return attendanceList(subjects.slice(0, count));
      case "Upcoming exams":
        return examList(exams.filter((x) => x.date >= current).slice(0, count));
      case "Goals":
        return goalList(goals.slice(0, count));
      case "Calendar":
        return calendar(true);
      case "Recent materials":
        return materialList(materials.slice(0, count));
      case "Quick actions":
        return quick();
      case "Upcoming classes":
        return schedule(
          Array.from({ length: 8 }, (_, i) => day(now, i)).flatMap((d) =>
            classes(d)
              .filter((c) => d !== current || c.time >= time)
              .map((x) => ({ ...x, on: d })),
          ),
          current,
          count,
        );
      case "Performance":
        return (
          <div className="pad">
            {subjects.slice(0, count).map((s) => (
              <div key={s.id} className="line">
                {s.title}
                <strong>
                  {s.grade || "–"} / {data[s.w].scale}
                </strong>
              </div>
            ))}
          </div>
        );
      case "Quick notes":
        return thoughts(count);
      case "Focus":
        return focusPanel();
    }
  };
  function empty(text: string, action?: () => void, label = "Add") {
    return (
      <div className="empty">
        {text}
        {action && btn(label, action, <Plus size={16} />, "link")}
      </div>
    );
  }
  function schedule(rows: Item[], d: string, count = 100) {
    return rows.length
      ? rows.slice(0, count).map((r, i) => {
          const on = r.on || d,
            s = subject(r),
            state = logState(r, on),
            live = on === current && r.time <= time && r.end > time;
          const upcoming =
            on === current &&
            time < r.time &&
            !rows.slice(0, i).some((x) => x.time > time);
          const clash = overlaps.some(
            (b) =>
              b.id !== r.id &&
              occurs(b, on) &&
              conflicts({ ...r, date: on, repeat: "Never" }, b) &&
              logState(b, on) !== "Cancelled",
          );
          return (
            <button
              key={r.id + on}
              className="row event"
              onClick={() => show({ ...r, on })}
            >
              <div className="slot">
                {clock(r.time)}
                <small>{r.on ? nice(r.on) : clock(r.end)}</small>
              </div>
              <i
                className="stripe"
                style={{ background: s?.color || colors[1] }}
              />
              <div className="grow">
                <b>{title(r)}</b>
                <small>
                  {combined && spaceName(r) + " · "}
                  {r.room || s?.room ? (
                    <>
                      <MapPin size={13} />
                      {r.room || s?.room}
                    </>
                  ) : (
                    r.kind
                  )}
                  {r.kind === "Exam" ? " · Exam" : ""}
                </small>
              </div>
              {clash && state !== "Cancelled" ? (
                <span className="warning" title="Time conflict">
                  <TriangleAlert size={17} />
                </span>
              ) : state ? (
                <span style={{ color: markColors[state] }} className="tag">
                  {state}
                </span>
              ) : live || upcoming ? (
                <span className="tag blue">{live ? "Now" : "Up next"}</span>
              ) : (
                <ChevronRight size={16} className="dim" />
              )}
            </button>
          );
        })
      : empty(
          "No classes or exams scheduled.",
          () => edit("Class"),
          "Add class",
        );
  }
  function taskList(rows: Item[]) {
    return rows.length
      ? rows.map((r) => (
          <div className={"row task " + cls("done", r.done)} key={r.id}>
            <button
              className="checkbox"
              role="checkbox"
              aria-checked={!!r.done}
              aria-label={"Complete " + r.title}
              onClick={() => complete(r)}
            >
              {r.done && <Check size={14} />}
            </button>
            <button className="grow" onClick={() => show(r)}>
              <b>{r.title}</b>
              <small>
                {subject(r) && (
                  <i
                    className="dot"
                    style={{ background: subject(r)?.color }}
                  />
                )}
                {subject(r)?.title || spaceName(r)}
                {r.date && r.date !== current ? " · " + nice(r.date) : ""}
                {r.time ? " · " + clock(r.time) : ""}
              </small>
            </button>
            {!r.done && (
              <Flag
                aria-label={r.priority + " priority"}
                size={16}
                color={
                  (
                    {
                      High: "#fa818b",
                      Medium: "#efb664",
                      Low: "#7299fe",
                    } as any
                  )[r.priority]
                }
              />
            )}
          </div>
        ))
      : empty("No tasks here.", () => edit("Task"), "Add task");
  }
  function examList(rows: Item[]) {
    return rows.length
      ? rows.map((r) => {
          let n = diff(r.date, current);
          return (
            <button key={r.id} className="row" onClick={() => show(r)}>
              <span className="datebox">
                {nice(r.date).split(" ")[0]}
                <strong>{dateOf(r.date).getDate()}</strong>
              </span>
              <div className="grow">
                <b>{title(r)}</b>
                <small>
                  {combined && spaceName(r) + " · "}
                  {clock(r.time)}
                  {r.room ? " · " + r.room : ""}
                  {r.earned !== undefined && r.earned !== ""
                    ? " · " + r.earned + "/" + r.maximum
                    : r.prep
                      ? " · " + r.prep + "% ready"
                      : ""}
                </small>
              </div>
              {overlaps.some((x) => x.id !== r.id && conflicts(r, x)) ? (
                <TriangleAlert size={17} className="warning" />
              ) : (
                <span className="tag">
                  {n < 0
                    ? "Past"
                    : n === 0
                      ? "Today"
                      : n === 1
                        ? "Tomorrow"
                        : n + " days"}
                </span>
              )}
            </button>
          );
        })
      : empty("No upcoming exams.", () => edit("Exam"), "Add exam");
  }
  function attendanceList(rows: Item[], full = false) {
    return rows.length
      ? rows.map((s) => {
          const a = actual(s);
          return (
            <button
              className="row attend"
              key={s.id}
              onClick={() =>
                full ? edit("Subject", s) : go("Attendance", "All", s.id)
              }
            >
              <div className="grow">
                <b>
                  <i className="dot" style={{ background: s.color }} />
                  {s.title}
                </b>
                {full && (
                  <small>
                    {a.yes} of {a.total} attended · {a.target}% target ·{" "}
                    {a.advice}
                  </small>
                )}
              </div>
              {bar(a.pct, s.color)}
              <strong className={cls("warning", !!a.need)}>
                {a.total ? +a.pct.toFixed(1) + "%" : "—"}
              </strong>
            </button>
          );
        })
      : empty("No subjects yet.", () => edit("Subject"), "Add subject");
  }
  function goalList(rows: Item[]) {
    return rows.length
      ? rows.map((r) => (
          <div className="row" key={r.id}>
            <button className="grow" onClick={() => show(r)}>
              <b>{r.title}</b>
              <small>
                {spaceName(r)} · {nice(r.date)} · {progress(r)}%
              </small>
              {bar(progress(r))}
            </button>
            <button
              className="ico"
              title="Toggle completion"
              onClick={() => complete(r)}
            >
              <CheckCircle2 color={r.done ? colors[2] : undefined} />
            </button>
          </div>
        ))
      : empty(
          "Add a goal and break it into milestones.",
          () => edit("Goal"),
          "Add goal",
        );
  }
  async function getFile(r: Item) {
    try {
      const f = await asset(owner, r.fileId);
      if (f) saveFile(f, r.filename);
      else tell("Connect to download this file.");
    } catch {
      tell("Could not download file");
    }
  }
  function materialList(rows: Item[]) {
    return rows.length
      ? rows.map((r) => (
          <div key={r.id} className="row">
            <span className="tile" style={{ color: subject(r)?.color }}>
              {r.type === "Link" ? <Link2 /> : <FileText />}
            </span>
            <button className="grow" onClick={() => show(r)}>
              <b>
                {r.pin && "★ "}
                {title(r)}
              </b>
              <small>
                {subject(r)?.title} · {r.type} {r.folder && " · " + r.folder}{" "}
                {r.tags}
              </small>
            </button>
            {r.url && (
              <a href={r.url} rel="noopener noreferrer" target="_blank">
                Open
              </a>
            )}
            {r.fileId && (
              <IconBtn label="Download" click={() => getFile(r)}>
                <Download />
              </IconBtn>
            )}
          </div>
        ))
      : empty(
          "Add notes, links or files to a subject.",
          () => edit("Material"),
          "Add material",
        );
  }
  function quick() {
    return (
      <div className="quick">
        {units.map(
          (x, i) =>
            enabled(modules[i]) && (
              <button key={x} onClick={() => edit(x)}>
                {symbol(x)}
                {x}
              </button>
            ),
        )}
      </div>
    );
  }
  function dashboard() {
    const name = prefs.name.trim().split(" ")[0],
      num = due.filter((r) => !r.done).length;
    return (
      <>
        <section className="hero">
          <div className="heroText">
            <div>
              <CalendarDays size={16} />
              {nice(current, true)}
            </div>
            <h1>
              Good{" "}
              {now.getHours() < 12
                ? "morning"
                : now.getHours() < 17
                  ? "afternoon"
                  : "evening"}
              {name ? ", " + name : ""}
            </h1>
            <p>
              {todayEvents.length || num ? (
                <>
                  You have{" "}
                  <strong>
                    {todayEvents.length}{" "}
                    {todayEvents.some((x) => x.kind === "Exam")
                      ? todayEvents.length === 1
                        ? "event"
                        : "events"
                      : todayEvents.length === 1
                        ? "class"
                        : "classes"}
                  </strong>{" "}
                  and{" "}
                  <strong>
                    {num} {num === 1 ? "task" : "tasks"}
                  </strong>{" "}
                  on your agenda today.
                </>
              ) : (
                "Your agenda is clear for today."
              )}
            </p>
          </div>
        </section>
        {editing && (
          <div className="toolbar">
            {btn("Manage widgets", () => popup("Widgets"), <LayoutGrid />)}
            {btn(
              "Reset layout",
              () => setLayout(defaultLayout()),
              <RotateCcw />,
            )}
            {btn("Done", () => E(false), <Check />, "primary")}
          </div>
        )}
        <div className="grid">
          {showWidgets
            .filter((x) => x.show)
            .map((x, i, arr) => {
              const target = targets[x.name] || x.name;
              const patch = (o: any) =>
                setLayout(
                  layout.map((k) => (k.name === x.name ? { ...k, ...o } : k)),
                );
              return (
                <section
                  key={x.name}
                  className={"card " + cls("custom", editing)}
                  style={{ gridColumn: "span " + (small ? 12 : x.size) }}
                  draggable={editing}
                  onDragStart={() => G(x.name)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => move(drag, x.name)}
                >
                  {editing && (
                    <div className="editrow">
                      <GripVertical />
                      {i > 0 && (
                        <IconBtn
                          label="Earlier"
                          click={() => move(x.name, arr[i - 1].name)}
                        >
                          <ArrowUp />
                        </IconBtn>
                      )}
                      {i < arr.length - 1 && (
                        <IconBtn
                          label="Later"
                          click={() => move(x.name, arr[i + 1].name)}
                        >
                          <ArrowDown />
                        </IconBtn>
                      )}
                      {!small && (
                        <select
                          aria-label="Width"
                          value={x.size}
                          onChange={(e) => patch({ size: +e.target.value })}
                        >
                          {[4, 5, 6, 7, 8, 12].map((n) => (
                            <option value={n} key={n}>
                              {Math.round((n / 12) * 100)}%
                            </option>
                          ))}
                        </select>
                      )}
                      <select
                        aria-label="Number of rows"
                        value={x.count}
                        onChange={(e) => patch({ count: +e.target.value })}
                      >
                        {[2, 3, 4, 5, 8, 10].map((n) => (
                          <option value={n} key={n}>
                            {n} rows
                          </option>
                        ))}
                      </select>
                      <IconBtn
                        label="Hide widget"
                        click={() => patch({ show: false })}
                      >
                        <X />
                      </IconBtn>
                    </div>
                  )}
                  <div className="cardhead">
                    {symbol(x.name)}
                    <h3>{labels[x.name] || x.name}</h3>
                    {x.name === "Tasks" && (
                      <span className="counter">
                        {due.filter((t) => t.done).length}/{due.length}
                      </span>
                    )}
                    <span className="grow" />
                    {x.name === "Tasks" && (
                      <IconBtn label="Add task" click={() => edit("Task")}>
                        <Plus size={18} />
                      </IconBtn>
                    )}
                    {target !== "Add" &&
                      btn(
                        x.name === "Attendance" ? "Details" : "View all",
                        () => go(target),
                        null,
                        "link",
                      )}
                  </div>
                  {widget(x.name, x.count)}
                </section>
              );
            })}
        </div>
        {!showWidgets.some((x) => x.show) &&
          empty(
            "Your dashboard is empty.",
            () => popup("Widgets"),
            "Choose widgets",
          )}
      </>
    );
  }

  function tabs(names: string[], active: string, select: (v: string) => void) {
    return (
      <div className="tabs">
        {names.map((t) => (
          <button
            key={t}
            className={cls("active", active === t)}
            onClick={() => select(t)}
          >
            {t}
          </button>
        ))}
      </div>
    );
  }
  function datebar() {
    return (
      <div className="line">
        <IconBtn label="Previous day" click={() => B(day(dateOf(date), -1))}>
          <ChevronLeft />
        </IconBtn>
        <input
          type="date"
          aria-label="Selected date"
          value={date}
          onChange={(e) => B(e.target.value || current)}
        />
        <IconBtn label="Next day" click={() => B(day(dateOf(date), 1))}>
          <ChevronRight />
        </IconBtn>
        {btn("Today", () => B(current))}
      </div>
    );
  }
  function calendar(compact = false) {
    const first = dateOf(date);
    first.setDate(1);
    const mv = (n: number) => {
      first.setMonth(first.getMonth() + n);
      B(day(first));
    };
    return (
      <div className="pad">
        <div className="line">
          <IconBtn label="Previous month" click={() => mv(-1)}>
            <ChevronLeft />
          </IconBtn>
          <strong>
            {first.toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })}
          </strong>
          <IconBtn label="Next month" click={() => mv(1)}>
            <ChevronRight />
          </IconBtn>
        </div>
        <div className="month">
          {days.map((d) => (
            <small key={d}>{d.slice(0, 3)}</small>
          ))}
          {Array.from({ length: 42 }, (_, i) => {
            const d = day(first, i - first.getDay()),
              events = [...tasks, ...exams, ...goals]
                .filter((r) => r.date === d && !r.done)
                .concat(classes(d));
            return (
              <button
                key={d}
                className={[
                  d === date ? "selected" : "",
                  d === current ? "today" : "",
                  d.slice(0, 7) !== date.slice(0, 7) ? "mute" : "",
                ].join(" ")}
                onClick={() => {
                  if (compact) go("Planner", "Calendar");
                  B(d);
                }}
              >
                {+d.slice(-2)}
                <span>
                  {events.slice(0, 4).map((e) => (
                    <i
                      key={e.id}
                      className="dot"
                      style={{ background: subject(e)?.color || colors[0] }}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  function section(
    name: string,
    body: React.ReactNode,
    action?: React.ReactNode,
  ) {
    return (
      <section className="card block">
        <div className="cardhead">
          <h3 className="grow">{name}</h3>
          {action}
        </div>
        {body}
      </section>
    );
  }
  function planner() {
    const selected = tasks.filter((x) =>
      view === "Completed"
        ? x.done
        : view === "Calendar"
          ? x.date === date
          : !x.done &&
            (view === "All" ||
              (view === "Today"
                ? x.date === current
                : view === "Upcoming"
                  ? x.date > current
                  : view === "Overdue"
                    ? x.date && x.date < current
                    : !x.date)),
    );
    return (
      <>
        {tabs(
          [
            "All",
            "Inbox",
            "Today",
            "Upcoming",
            "Overdue",
            "Calendar",
            "Completed",
          ],
          view,
          V,
        )}
        {view === "Calendar" && (
          <div className="split">
            {section("Calendar", calendar())}
            <div>
              {section(
                nice(date, true),
                schedule(
                  [
                    ...classes(date),
                    ...exams.filter((x) => x.date === date),
                  ].sort(byTime),
                  date,
                ),
              )}
              {goals.some((r) => r.date === date) &&
                section(
                  "Goals",
                  goalList(goals.filter((r) => r.date === date)),
                )}
            </div>
          </div>
        )}
        {section(
          view === "Calendar" ? nice(date) + " tasks" : view + " tasks",
          taskList(selected),
        )}
      </>
    );
  }
  function attendancePage() {
    const matches = subjects.filter((s) => !detail || detail === s.id);
    return (
      <>
        {selectSubject(detail, D)}
        {section("Attendance by subject", attendanceList(matches, true))}
        {section(
          "Mark attendance",
          <>
            {classes(date)
              .filter((r) => !detail || r.sub === detail)
              .map((r) => (
                <div className="row wrap" key={r.id}>
                  <div className="grow">
                    <b>{title(r)}</b>
                    <small>
                      {clock(r.time)} · {r.room || subject(r)?.room}
                    </small>
                  </div>
                  {markButtons(r, date)}
                </div>
              ))}
            {!classes(date).some((r) => !detail || r.sub === detail) &&
              empty(
                "No classes scheduled for this date.",
                () => edit("Class", undefined, { date, repeat: "Never" }),
                "Extra class",
              )}
          </>,
          datebar(),
        )}
        {section(
          "History",
          list("Mark")
            .filter((x) => !detail || x.sub === detail)
            .sort(byDate)
            .reverse()
            .map((x) => (
              <button className="row" key={x.id} onClick={() => B(x.date)}>
                <div className="grow">
                  {subject(x)?.title} · {nice(x.date)} ·{" "}
                  {clock(data[x.classId]?.time)}
                </div>
                <strong style={{ color: markColors[x.state] }}>
                  {x.state}
                </strong>
              </button>
            )),
        )}
      </>
    );
  }
  function markButtons(r: Item, d: string) {
    return d > current ? (
      <small>Upcoming</small>
    ) : (
      <div className="line">
        {Object.keys(markColors).map((s) => (
          <button
            type="button"
            key={s}
            className="btn"
            style={
              logState(r, d) === s
                ? { color: markColors[s], borderColor: markColors[s] }
                : {}
            }
            onClick={() => mark(r, d, s)}
          >
            {s}
          </button>
        ))}
      </div>
    );
  }
  function selectSubject(v: string, fn: (s: string) => void) {
    return (
      <select
        aria-label="Filter by subject"
        className="filter"
        value={v}
        onChange={(e) => fn(e.target.value)}
      >
        <option value="">All subjects</option>
        {subjects.map((s) => (
          <option key={s.id} value={s.id}>
            {combined && spaceName(s) + " · "}
            {s.title}
          </option>
        ))}
      </select>
    );
  }
  function subjectPage() {
    if (
      detail &&
      data[detail] &&
      !data[detail].deleted &&
      !data[detail].archive
    ) {
      const s = data[detail],
        related = (x: Item) => x.sub === detail;
      return (
        <>
          {btn("All subjects", () => D(""), <ChevronLeft />, "link")}
          <div className="heading">
            <div>
              <h2>{s.title}</h2>
              <p>
                {[
                  spaceName(s),
                  s.term,
                  s.code,
                  s.previousSemester ? "Repeat from " + s.previousSemester : "",
                  s.teacher,
                  s.room,
                  s.credits + " credits",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            {btn("Edit subject", () => edit("Subject", s), <PenLine />)}
          </div>
          {s.body &&
            section(
              "Syllabus and notes",
              <p className="pad preserve">{s.body}</p>,
            )}
          {enabled("Attendance") &&
            section(
              "Attendance",
              attendanceList([s], true),
              btn("Open", () => go("Attendance", "All", s.id), null, "link"),
            )}
          {enabled("Timetable") &&
            section(
              "Timetable",
              <>
                {courses.filter(related).map((r) => (
                  <button
                    key={r.id}
                    className="row"
                    onClick={() => edit("Class", r)}
                  >
                    {r.repeat === "Weekly"
                      ? r.weekdays
                          .map((i: number) => days[i]?.slice(0, 3))
                          .join(", ")
                      : nice(r.date)}{" "}
                    · {clock(r.time)} – {clock(r.end)}
                  </button>
                ))}
              </>,
              btn("Add class", () => edit("Class"), <Plus />, "link"),
            )}
          {section(
            "Tasks and assignments",
            taskList(tasks.filter(related)),
            btn("New task", () => edit("Task"), <Plus />, "link"),
          )}
          {enabled("Library") &&
            section(
              "Library",
              materialList(materials.filter(related)),
              btn("New material", () => edit("Material"), <Plus />, "link"),
            )}
          {enabled("Exams") &&
            section(
              "Exams",
              examList(exams.filter(related)),
              btn("New exam", () => edit("Exam"), <Plus />, "link"),
            )}
          {enabled("Focus") &&
            section(
              "Study history",
              sessionList(list("Session").filter(related)),
            )}
        </>
      );
    }
    return (
      <div className="cards">
        {subjects.map((s) => (
          <button className="card subject" key={s.id} onClick={() => D(s.id)}>
            <div className="line">
              <span className="tile" style={{ color: s.color }}>
                <BookOpen />
              </span>
              <ChevronRight />
            </div>
            <h3>{s.title}</h3>
            <small>
              {[spaceName(s), s.term, s.code].filter(Boolean).join(" · ")}
            </small>
            <p>
              {s.credits} credits ·{" "}
              {materials.filter((r) => r.sub === s.id).length} materials
            </p>
            {enabled("Attendance") && (
              <>
                {bar(actual(s).pct, s.color)}
                <small>
                  {actual(s).total
                    ? actual(s).pct.toFixed(1) + "% attendance"
                    : "No attendance yet"}
                </small>
              </>
            )}
          </button>
        ))}
        {btn("New subject", () => edit("Subject"), <Plus />, "card addCard")}
      </div>
    );
  }
  function simulator() {
    const spaceObj = combined ? data[scenario.space] || w : w;
    const scoped = subjects.filter((s) => s.w === spaceObj.id);
    const tab = view === "All" ? "Grades" : view;
    const p = (patch: any) => S({ ...scenario, ...patch });
    function num(
      label: string,
      key: string,
      value: number,
      max = 10000,
      step = 1,
      onChange?: (v: number) => void,
    ) {
      return (
        <label>
          {label}
          <input
            type="number"
            min={0}
            max={max}
            step={step}
            value={value}
            onChange={(e) => {
              const v = Math.min(max, Math.max(0, +e.target.value));
              onChange ? onChange(v) : p({ [key]: v });
            }}
          />
        </label>
      );
    }
    const credits = scenario.credits ?? +spaceObj.credits,
      cg = scenario.points ?? +spaceObj.points,
      scale = +spaceObj.scale;
    const terms = scoped.map((s) => ({
      ...s,
      grade: s.grade === "" ? 0 : +s.grade,
      ...scenario[s.id],
    }));
    const target = scenario.target ?? scale * 0.75;
    const calc = forecast(credits * cg, credits, terms, target);
    const stat = (k: string, v: string) => (
      <div className="stat">
        <small>{k}</small>
        <strong>{v}</strong>
      </div>
    );
    return (
      <>
        {combined && (
          <select
            value={spaceObj.id}
            onChange={(e) => S({ space: e.target.value })}
          >
            {work.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title}
              </option>
            ))}
          </select>
        )}
        {tabs(["Grades", "Target", "Attendance"], tab, V)}
        <p>Try different outcomes here. Your saved records stay unchanged.</p>
        {tab === "Attendance" ? (
          scoped.map((s) => {
            const a = actual(s),
              att = scenario[s.id]?.att || 0,
              miss = scenario[s.id]?.miss || 0,
              proj = attendance(a.yes + att, a.total + att + miss, a.target);
            return (
              <React.Fragment key={s.id}>
                {section(
                  s.title,
                  <div className="pad">
                    <div className="fields">
                      {num("Classes to attend", "att", att, 500, 1, (v) =>
                        p({ [s.id]: { ...scenario[s.id], att: v } }),
                      )}
                      {num("Classes to miss", "miss", miss, 500, 1, (v) =>
                        p({ [s.id]: { ...scenario[s.id], miss: v } }),
                      )}
                    </div>
                    <div className="stats">
                      {stat("Current", a.pct.toFixed(1) + "%")}
                      {stat("Projected", proj.pct.toFixed(1) + "%")}
                      {stat("Target " + a.target + "%", proj.advice)}
                    </div>
                  </div>,
                )}
              </React.Fragment>
            );
          })
        ) : (
          <>
            {section(
              "Academic record",
              <div className="pad">
                <div className="fields">
                  {num("Prior credits", "credits", credits)}
                  {num("Prior CGPA", "points", cg, scale, 0.01)}
                  {tab === "Target" &&
                    num("Target CGPA", "target", target, scale, 0.01)}
                </div>
                <div className="stats">
                  {stat("Projected SGPA", calc.sgpa.toFixed(2))}
                  {stat(
                    "Projected CGPA",
                    calc.removed > credits || calc.cgpa < 0 || calc.cgpa > scale
                      ? "Invalid inputs"
                      : calc.cgpa.toFixed(2),
                  )}
                  {tab === "Target" &&
                    stat(
                      "Required SGPA",
                      !terms.length
                        ? "Add subjects"
                        : calc.removed > credits
                          ? "Check credits"
                          : calc.required > scale + 1e-9
                            ? "Out of reach"
                            : Math.max(
                                0,
                                Math.ceil(calc.required * 100 - 1e-8) / 100,
                              ).toFixed(2),
                    )}
                </div>
              </div>,
              btn("Reset", () => S({}), <RotateCcw />, "link"),
            )}
            {terms.map((s) => {
              const set = (patch: any) =>
                p({ [s.id]: { ...scenario[s.id], ...patch } });
              return (
                <React.Fragment key={s.id}>
                  {section(
                    s.title,
                    <div className="pad fields">
                      {num("Credits", "credits", s.credits, 100, 1, (v) =>
                        set({ credits: v }),
                      )}
                      {num(
                        "Grade points / " + scale,
                        "grade",
                        s.grade,
                        scale,
                        0.1,
                        (v) => set({ grade: v }),
                      )}
                      <label className="inline">
                        <input
                          type="checkbox"
                          checked={!!s.replace}
                          onChange={() => set({ replace: !s.replace, old: 0 })}
                        />
                        Replace prior attempt
                      </label>
                      {s.replace &&
                        num("Previous points", "old", s.old, scale, 0.1, (v) =>
                          set({ old: v }),
                        )}
                    </div>,
                  )}
                </React.Fragment>
              );
            })}
            <p>
              Assumes credit-weighted grades. Blank grades count as zero. Select
              replacement only for credits already in your previous CGPA.
              Results are estimates.
            </p>
          </>
        )}
        {!scoped.length &&
          empty(
            "Add a subject to simulate its results.",
            () => edit("Subject"),
            "Add subject",
          )}
      </>
    );
  }
  function thoughts(count = 100) {
    return (
      <>
        {list("Thought")
          .sort((a, b) => b.stamp - a.stamp)
          .slice(0, count)
          .map((r) => (
            <div className="row" key={r.id}>
              <button className="grow" onClick={() => show(r)}>
                {r.title}
              </button>
              {btn(
                "Make task",
                () => edit("Task", undefined, { title: r.title, source: r.id }),
                null,
                "link",
              )}
            </div>
          ))}
        {btn("Capture a thought", () => edit("Thought"), <Plus />, "row blue")}
      </>
    );
  }
  function sessionList(rows: Item[]) {
    return (
      <>
        {rows
          .sort(byDate)
          .reverse()
          .map((r) => (
            <button
              className="row"
              key={r.id}
              onClick={() => edit("Session", r)}
            >
              <div className="grow">
                {subject(r)?.title || r.title || "Study"} · {nice(r.date)}
              </div>
              {r.minutes} min
            </button>
          ))}
        <p className="pad">
          {rows.reduce((n, r) => n + Number(r.minutes), 0)} minutes studied
        </p>
      </>
    );
  }
  function focusPanel() {
    return (
      <div className="pad center">
        {tabs(["Pomodoro", "Countdown", "Stopwatch"], timer.type, (t) =>
          setTimer({ type: t, start: null, elapsed: 0, minutes: 25 }),
        )}
        <div className="digits">
          {duration(
            Math.max(
              0,
              timer.type === "Stopwatch"
                ? elapsed
                : timer.minutes * 60 - elapsed,
            ),
          )}
        </div>
        {timer.type === "Countdown" && !timer.start && (
          <label>
            Minutes
            <input
              type="number"
              value={timer.minutes}
              onChange={(e) =>
                setTimer({
                  minutes: Math.min(360, Math.max(1, +e.target.value)),
                })
              }
            />
          </label>
        )}
        {selectSubject(timer.sub, (sub) => setTimer({ sub }))}
        <div className="toolbar">
          {btn(
            timer.start ? "Pause" : "Start",
            () => setTimer({ start: timer.start ? null : Date.now(), elapsed }),
            timer.start ? <Pause /> : <Play />,
            "primary",
          )}
          {btn(
            "Reset",
            () => setTimer({ start: null, elapsed: 0 }),
            <RotateCcw />,
          )}
          {elapsed > 0 && btn("Finish", finish, <Check />)}
        </div>
      </div>
    );
  }

  function settings() {
    const toggle = (
      name: string,
      value: boolean,
      fn: () => void,
      hint = "",
    ) => (
      <div className="row" key={name}>
        <div className="grow">
          <b>{name}</b>
          {hint && <small>{hint}</small>}
        </div>
        <Switch title={name} value={value} onClick={fn} />
      </div>
    );
    return (
      <>
        {section(
          "Account",
          <>
            <div className="row">
              <div className="grow">
                <b>{prefs.name}</b>
                <small>
                  {android
                    ? "Offline records stay on this phone."
                    : "Records stay in this browser."}
                </small>
              </div>
              {btn("Profile", () => popup("Edit", prefs), <PenLine />)}
            </div>
            {android?.hasAccount() && (
              <button
                className="row blue"
                onClick={() => android?.openAccount()}
              >
                Open synced workspace in browser
              </button>
            )}
            {sample && (
              <div className="row">
                <span className="grow">Example data is visible</span>
                {btn("Clear examples", resetSample)}
              </div>
            )}
          </>,
        )}
        {section(
          "Appearance",
          <>
            {toggle("Dark mode", prefs.theme === "Dark", () =>
              setPref({ theme: prefs.theme === "Dark" ? "Light" : "Dark" }),
            )}
            <div className="row">
              <b className="grow">Accent colour</b>
              <input
                aria-label="Accent colour"
                type="color"
                value={prefs.accent}
                onChange={(e) => setPref({ accent: e.target.value })}
              />
            </div>
            {btn(
              "Customise dashboard",
              () => {
                go("Today");
                E(true);
              },
              <LayoutGrid />,
              "row",
            )}
          </>,
        )}
        {section(
          "Features · " + w.title,
          features.map((f) =>
            toggle(f, !w.disabled.includes(f), () =>
              change({
                ...w,
                disabled: w.disabled.includes(f)
                  ? w.disabled.filter((k: string) => k !== f)
                  : [...w.disabled, f],
              }),
            ),
          ),
        )}
        {section(
          "Reminders",
          <>
            {!android &&
              toggle(
                "Device notifications",
                notify,
                async () => {
                  const n =
                    !notify &&
                    "Notification" in window &&
                    (await Notification.requestPermission()) === "granted";
                  setNotify(n);
                  localStorage.setItem("alerts", n ? "yes" : "no");
                  if (!notify && !n)
                    tell("Notifications are unavailable or blocked.");
                },
                "While StudentOS is open. Example entries stay silent.",
              )}
            {btn(
              "Reminder times and quiet hours",
              () => popup("Edit", { ...prefs, reminders: true }),
              <AlarmClock />,
              "row",
            )}
            <div className="row wrap">
              <div className="grow">
                <b>Calendar reminders</b>
                <small>
                  Import a snapshot into your calendar for alerts while closed.
                  Includes up to 180 days of weekly classes.
                </small>
              </div>
              {btn("Export .ics", reminderFile, <Download />)}
            </div>
          </>,
        )}
        {section(
          "Advanced",
          <>
            {toggle(
              "Multiple workspaces",
              !!prefs.multiple,
              () => {
                setPref({ multiple: !prefs.multiple });
                setSpace("main");
              },
              "Manage separate degrees and exam preparation.",
            )}
            {prefs.multiple &&
              toggle("Combined overview", !!prefs.combined, () =>
                setPref({ combined: !prefs.combined }),
              )}
            {work
              .filter((u) => prefs.multiple || u.id === "main")
              .map((x) => (
                <button
                  key={x.id}
                  className="row"
                  onClick={() => edit("Workspace", x)}
                >
                  <span className="grow">
                    {x.title} · {x.org} {x.term}
                  </span>
                  <PenLine />
                </button>
              ))}
            {prefs.multiple &&
              btn(
                "Add workspace",
                () => edit("Workspace"),
                <Plus />,
                "row blue",
              )}
            <div className="row wrap">
              <div className="grow">
                <b>Back up records</b>
                <small>
                  Includes text and settings. Download attached files
                  separately.
                </small>
              </div>
              {btn(
                "Export JSON",
                () =>
                  saveFile(
                    new Blob([JSON.stringify(savedRows)], {
                      type: "application/json",
                    }),
                    "StudentOS-" + current + ".json",
                  ),
                <Download />,
              )}
              <label className="btn">
                Import
                <input
                  hidden
                  type="file"
                  accept=".json"
                  onChange={async (e) => {
                    try {
                      const rows = JSON.parse(await e.target.files![0].text());
                      if (
                        !Array.isArray(rows) ||
                        !rows.find(
                          (r) => r.id === "main" && r.kind === "Workspace",
                        ) ||
                        !rows.find(
                          (r) => r.id === "preferences" && r.kind === "config",
                        ) ||
                        rows.some(
                          (r) =>
                            !r ||
                            !/^[-a-zA-Z0-9_]{1,150}$/.test(r.id) ||
                            ["__proto__", "constructor", "prototype"].includes(
                              r.id,
                            ) ||
                            !r.kind ||
                            r.purgeFile ||
                            (r.url && !/^https?:\/\//i.test(r.url)),
                        )
                      )
                        throw Error();
                      if (
                        confirm(
                          "Merge this StudentOS backup? Matching entries will be replaced.",
                        )
                      ) {
                        change(...rows);
                        tell("Imported records");
                      }
                    } catch {
                      tell("Choose a valid StudentOS backup.");
                    }
                  }}
                />
              </label>
            </div>
          </>,
        )}
      </>
    );
  }
  const creating = units[modules.indexOf(page)];
  function content() {
    switch (page) {
      case "Today":
        return dashboard();
      case "Settings":
        return settings();
      case "Planner":
        return planner();
      case "Goals":
        return section("Milestones", goalList(goals));
      case "Subjects":
        return subjectPage();
      case "Timetable":
        return (
          <>
            {tabs(
              ["Day", "Week", "Recurring"],
              view === "All" ? "Day" : view,
              V,
            )}
            {datebar()}
            {view === "Recurring"
              ? section(
                  "Weekly classes",
                  courses
                    .filter((x) => x.repeat === "Weekly")
                    .map((r) => (
                      <button
                        className="row"
                        key={r.id}
                        onClick={() => edit("Class", r)}
                      >
                        <span className="grow">
                          {title(r)} ·{" "}
                          {r.weekdays
                            .map((i: number) => days[i].slice(0, 3))
                            .join(", ")}
                        </span>
                        {clock(r.time)}
                        <PenLine />
                      </button>
                    )),
                )
              : Array.from({ length: view === "Week" ? 7 : 1 }, (_, i) =>
                  day(dateOf(date), i),
                ).map((d) => (
                  <React.Fragment key={d}>
                    {section(
                      nice(d, true),
                      schedule(
                        [
                          ...classes(d),
                          ...exams.filter((x) => x.date === d),
                        ].sort(byTime),
                        d,
                      ),
                      btn(
                        "Add",
                        () =>
                          edit("Class", undefined, {
                            date: d,
                            weekdays: [dateOf(d).getDay()],
                          }),
                        <Plus />,
                        "link",
                      ),
                    )}
                  </React.Fragment>
                ))}
          </>
        );
      case "Attendance":
        return attendancePage();
      case "Library":
        return (
          <>
            <div className="toolbar">
              {selectSubject(filter, H)}
              <input
                type="search"
                placeholder="Find a title, folder or tag"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            </div>
            {section(
              "Study materials",
              materialList(
                materials.filter(
                  (x) =>
                    (!filter || x.sub === filter) &&
                    [x.title, x.body, x.tags, x.folder]
                      .join(" ")
                      .toLowerCase()
                      .includes(query.toLowerCase()),
                ),
              ),
            )}
          </>
        );
      case "Exams":
        return (
          <>
            {section(
              "Upcoming",
              examList(exams.filter((x) => x.date >= current)),
            )}
            {exams.some((x) => x.date < current) &&
              section(
                "Past exams",
                examList(exams.filter((x) => x.date < current)),
              )}
          </>
        );
      case "Insights":
        return (
          <Insights
            spaces={combined ? work : [w]}
            rows={savedRows}
            current={current}
            change={change}
            tell={tell}
            download={getFile}
            openSubject={(id) => go("Subjects", "All", id)}
            activeTimer={timer.sub}
            resetTimer={() => setTimer({ sub: "", elapsed: 0, start: null })}
          />
        );
      case "Simulator":
        return simulator();
      case "Brain Dump":
        return section("Inbox", thoughts());
      case "Focus":
        return (
          <>
            {section("Study timer", focusPanel())}
            {section("Study history", sessionList(list("Session")))}
          </>
        );
    }
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    A("");
    const f = { ...form };
    if (
      data[f.id]?.archive ||
      data[f.sub]?.archive ||
      data[f.id]?.deleted ||
      data[f.sub]?.deleted
    )
      return A(
        "This record or subject has closed. Please reopen the active semester.",
      );
    if (["Class", "Exam"].includes(f.kind)) {
      if (f.end <= f.time) return A("End time must be after the start.");
      if (f.repeat === "Weekly" && !f.weekdays.length)
        return A("Choose at least one weekday.");
      if (f.until && f.until < f.date)
        return A("The last date must follow the first.");
    }
    if (f.kind === "Subject" && +f.yes > +f.total)
      return A("Attended classes cannot exceed the total.");
    if (f.kind === "Workspace" && +f.points > +f.scale)
      return A("CGPA exceeds the grading scale.");
    if (["Class", "Material"].includes(f.kind) && !data[f.sub])
      return A("Add a subject in this workspace first.");
    if (
      f.kind === "Material" &&
      f.type === "Link" &&
      !/^https?:\/\//i.test(f.url)
    )
      return A("Use a link starting with https:// or http://.");
    if (f.kind === "Task" && f.repeat !== "Never" && !f.date)
      return A("Choose the first due date.");
    if (f.kind === "Material") {
      if (f.type !== "Link") delete f.url;
      if (f.type !== "File") {
        delete f.filename;
        delete f.fileId;
      }
      if (file && f.type === "File") {
        if (file.size > 20 * 1024 * 1024)
          return A("Choose a file up to 20 MB.");
        U(true);
        try {
          f.fileId = uid();
          f.filename = file.name;
          await asset(owner, f.fileId, "POST", file);
        } catch (err: any) {
          A(err.message);
          return;
        } finally {
          U(false);
        }
      }
    }
    delete f.reminders;
    delete f.on;
    if (
      f.kind === "Workspace" &&
      (f.points !== data[f.id]?.points || f.credits !== data[f.id]?.credits)
    )
      delete f.exampleGrades;
    if (f.sample) delete f.sample;
    if (f.kind === "Exam" && f.maximum && +f.earned > +f.maximum)
      return A("Earned marks cannot exceed the maximum.");
    if (f.kind === "Exam" && f.earned && !f.maximum)
      return A("Enter maximum marks for this exam.");
    if (
      f.kind === "Workspace" &&
      all.some(
        (r) => r.w === f.id && r.kind === "Subject" && +r.grade > +f.scale,
      )
    )
      return A("A subject grade exceeds this scale. Adjust it first.");
    if (
      f.title !== undefined &&
      f.kind !== "Session" &&
      f.kind !== "Class" &&
      !f.title.trim()
    )
      return A("Enter a name or title.");
    if (f.kind === "Class") f.title = "";
    const extra: Item[] = [];
    if (f.source && data[f.source]?.kind === "Thought")
      extra.push(off(data[f.source]));
    if (f.kind === "Class" && data[f.id] && f.sub !== data[f.id].sub)
      for (const x of all.filter((x) => x.classId === f.id))
        extra.push({ ...x, sub: f.sub });
    change(f, ...extra);
    if (data[f.id]?.fileId && data[f.id].fileId !== f.fileId)
      asset(owner, data[f.id].fileId, "DELETE").catch(() =>
        tell("Previous attachment could not be removed."),
      );
    close();
    if (f.kind === "Workspace" && !data[f.id]) choose(f.id);
    tell(
      ["Class", "Exam"].includes(f.kind) &&
        overlaps.some((x) => x.id !== f.id && conflicts(x, f))
        ? "Saved · Schedule conflict detected"
        : "Saved",
    );
  }
  function remove(r: Item) {
    const linked = savedRows.filter(
      (x) => x.w === r.id || x.sub === r.id || x.classId === r.id,
    );
    if (
      !confirm(
        "Delete " +
          title(r) +
          (linked.length ? " and " + linked.length + " linked entries" : "") +
          "?",
      )
    )
      return;
    const drop = [r, ...linked];
    change(...drop.map(off));
    drop
      .filter((x) => x.fileId)
      .forEach((x) =>
        asset(owner, x.fileId, "DELETE").catch(() =>
          tell("Could not remove attachment"),
        ),
      );
    if (r.kind === "Subject") {
      D("");
      H("");
    }
    if (r.id === space) choose("main");
    close();
  }
  function editor() {
    const f = form,
      k = f.kind,
      exists = !!data[f.id],
      ws = data[f.w] || w;
    const field = (
      label: string,
      key: string,
      type = "text",
      props: any = {},
    ) => (
      <label>
        {label}
        <input
          type={type}
          maxLength={150}
          value={f[key] ?? ""}
          onChange={(e) => update({ [key]: e.target.value })}
          {...props}
        />
      </label>
    );
    const number = (
      label: string,
      key: string,
      max = 10000,
      min = 0,
      step = 1,
      required = true,
    ) => field(label, key, "number", { max, min, step, required });
    const pick = (
      label: string,
      key: string,
      choices: any[],
      patch?: (v: string) => any,
    ) => (
      <label>
        {label}
        <select
          value={f[key] ?? ""}
          onChange={(e) =>
            update({ [key]: e.target.value, ...patch?.(e.target.value) })
          }
        >
          {choices.map((x) =>
            Array.isArray(x) ? (
              <option value={x[0]} key={x[0]}>
                {x[1]}
              </option>
            ) : (
              <option key={x}>{x}</option>
            ),
          )}
        </select>
      </label>
    );
    const req = { required: true };
    const area = (label: string, key = "body") => (
      <label className="wide">
        {label}
        <textarea
          value={f[key] || ""}
          maxLength={40000}
          rows={5}
          required={key === "title"}
          onChange={(e) => update({ [key]: e.target.value })}
        />
      </label>
    );
    const timed = ["Class", "Exam"].includes(k);
    const check = (name: string, key: string) => (
      <label className="inline">
        <input
          type="checkbox"
          checked={!!f[key]}
          onChange={() => update({ [key]: !f[key] })}
        />
        {name}
      </label>
    );
    const leadOptions = [
      [-1, "Off"],
      [0, "At start"],
      [5, "5 minutes before"],
      [15, "15 minutes before"],
      [30, "30 minutes before"],
      [60, "1 hour before"],
      [120, "2 hours before"],
      [1440, "1 day before"],
      [2880, "2 days before"],
    ];
    return (
      <form onSubmit={submit}>
        <div className="fields">
          {k === "config" &&
            (!f.reminders ? (
              <>
                {field("Display name", "name", "text", req)}
                {pick("Theme", "theme", ["Dark", "Light"])}
              </>
            ) : (
              <>
                {pick("Classes", "lead", leadOptions)}
                {pick("Tasks", "taskLead", leadOptions)}
                {pick("Exams", "examLead", leadOptions)}
                {pick("Goals", "goalLead", leadOptions)}
                {check("Quiet hours", "quiet")}
                {f.quiet && (
                  <>
                    {field("From", "quietFrom", "time", req)}
                    {field("Until", "quietTo", "time", req)}
                  </>
                )}
                <small className="wide">
                  Deadlines without a time use 6 PM local time.
                </small>
              </>
            ))}
          {k === "Thought"
            ? area("What’s on your mind?", "title")
            : !["Class", "config"].includes(k) && (
                <div className="wide">
                  {field(
                    k === "Subject" || k === "Workspace" ? "Name" : "Title",
                    "title",
                    "text",
                    { required: k !== "Session", autoFocus: true },
                  )}
                </div>
              )}
          {k === "Workspace" && (
            <>
              {field("University or organisation", "org")}
              {field("Term label", "term")}
              {exists && (
                <small className="wide">
                  Renaming only changes the label. To start a new semester, use
                  Insights → End semester.
                </small>
              )}
              {field("Colour", "color", "color")}
              {number("Attendance target (%)", "target", 99, 1)}
              {number("Grade scale", "scale", 100, 1)}
              {number("Previous CGPA", "points", 100, 0, 0.01)}
              {number("Previous credits", "credits")}
            </>
          )}
          {!["Workspace", "config"].includes(k) &&
            ((prefs.multiple &&
              (!exists || !["Subject", "Class"].includes(k))) ||
              ["Goal", "Task"].includes(k)) &&
            pick(
              "Workspace",
              "w",
              [
                ...work
                  .filter((x) => prefs.multiple || x.id === w.id)
                  .map((x) => [x.id, x.title]),
                ...(["Goal", "Task"].includes(k)
                  ? [["personal", "Personal"]]
                  : []),
              ],
              (v) => ({
                sub: ["Material", "Class"].includes(k)
                  ? all.find((x) => x.w === v && x.kind === "Subject")?.id || ""
                  : "",
              }),
            )}
          {["Task", "Class", "Material", "Exam", "Session"].includes(k) &&
            f.w !== "personal" &&
            pick("Subject", "sub", [
              ...(!["Class", "Material"].includes(k)
                ? [["", "No subject"]]
                : []),
              ...all
                .filter((x) => x.kind === "Subject" && x.w === f.w)
                .map((x) => [x.id, x.title]),
            ])}
          {k === "Subject" && (
            <>
              {field("Paper code", "code")}
              {field("Teacher", "teacher")}
              {field("Room", "room")}
              {field("Semester or term", "term")}
              {field("Colour", "color", "color")}
              {number("Credits", "credits", 100, 1)}
              {number("Grade points", "grade", ws.scale, 0, 0.01, false)}
              {number("Target (%) · optional", "target", 99, 1, 1, false)}
              <small className="wide">
                Enter attendance from before you started marking classes here.
              </small>
              {number("Already attended", "yes")}
              {number("Already held", "total")}
              {area("Syllabus and notes")}
            </>
          )}
          {k === "Material" && (
            <>
              {pick("Material type", "type", ["Note", "Link", "File"])}
              {f.type === "Link" &&
                field("Website, Drive or YouTube URL", "url", "url", req)}
              {f.type === "File" && (
                <label className="wide">
                  {f.filename || "Choose a file up to 20 MB"}
                  <input
                    type="file"
                    required={!f.fileId}
                    onChange={(e) => P(e.target.files?.[0] || null)}
                  />
                </label>
              )}
              {field("Folder · optional", "folder")}
              {field("Tags · optional", "tags")}
              {check("Pin to top", "pin")}
              {area("Notes")}
            </>
          )}
          {k === "Task" && (
            <>
              {pick("Type", "type", ["Task", "Assignment", "Reminder"])}
              {pick("Priority", "priority", ["High", "Medium", "Low"])}
              {pick("Repeat", "repeat", ["Never", "Daily", "Weekly"])}
            </>
          )}
          {k === "Class" && pick("Repeats", "repeat", ["Weekly", "Never"])}
          {["Task", "Goal", "Class", "Exam", "Session"].includes(k) &&
            field(
              k === "Task"
                ? "Due date · leave empty for inbox"
                : k === "Class"
                  ? "Starts on"
                  : "Date",
              "date",
              "date",
              { required: timed || k === "Session" },
            )}
          {k === "Class" && f.repeat === "Weekly" && (
            <>
              {field("Ends on · optional", "until", "date")}
              <div className="wide weekdays">
                {days.map((d, i) => (
                  <button
                    type="button"
                    key={i}
                    aria-pressed={f.weekdays.includes(i)}
                    onClick={() =>
                      update({
                        weekdays: f.weekdays.includes(i)
                          ? f.weekdays.filter((n: number) => n !== i)
                          : [...f.weekdays, i],
                      })
                    }
                  >
                    {d.slice(0, 2)}
                  </button>
                ))}
              </div>
            </>
          )}
          {timed && (
            <>
              {field("Start", "time", "time", req)}
              {field("End", "end", "time", req)}
              {field("Room or location", "room", "text", {
                placeholder: data[f.sub]?.room || "",
              })}
            </>
          )}
          {k === "Session" && number("Minutes", "minutes", 1440, 1)}
          {k === "Exam" && (
            <>
              {number("Preparation (%)", "prep", 100, 0, 1, false)}
              {number("Marks earned", "earned", 10000, 0, 0.01, false)}
              {number("Maximum marks", "maximum", 10000, 1, 1, false)}
              {number("Weight (%)", "weight", 100, 0, 0.1, false)}
            </>
          )}
          {["Task", "Goal"].includes(k) && field("Time", "time", "time")}
          {(timed || k === "Task" || k === "Goal") &&
            pick("Reminder", "lead", [["", "Use default"], ...leadOptions])}
          {["Task", "Goal", "Exam", "Class"].includes(k) && area("Details")}
          {["Task", "Goal"].includes(k) && (
            <div className="wide">
              <b>{k === "Task" ? "Subtasks" : "Milestones"}</b>
              {f.items.map((it: any, i: number) => (
                <div className="line" key={i}>
                  <input
                    type="checkbox"
                    aria-label="Completed"
                    checked={!!it.done}
                    onChange={() =>
                      update({
                        items: f.items.map((v: any, j: number) =>
                          i === j ? { ...it, done: !it.done } : v,
                        ),
                      })
                    }
                  />
                  <input
                    value={it.text}
                    required
                    onChange={(e) =>
                      update({
                        items: f.items.map((v: any, j: number) =>
                          i === j ? { ...it, text: e.target.value } : v,
                        ),
                      })
                    }
                  />
                  {k === "Goal" && it.text && (
                    <IconBtn
                      label="Create task from milestone"
                      click={() => {
                        change(f);
                        edit("Task", undefined, {
                          title: it.text,
                          w: f.w,
                          date: f.date,
                        });
                      }}
                    >
                      <ListChecks />
                    </IconBtn>
                  )}
                  <IconBtn
                    label="Remove"
                    click={() =>
                      update({
                        items: f.items.filter((_: any, j: number) => i !== j),
                      })
                    }
                  >
                    <X />
                  </IconBtn>
                </div>
              ))}
              {btn(
                "Add item",
                () => update({ items: [...f.items, { text: "" }] }),
                <Plus />,
                "link",
              )}
            </div>
          )}
        </div>
        {error && (
          <p role="alert" className="warning">
            {error}
          </p>
        )}
        <div className="actions">
          {exists && !["config"].includes(k) && f.id !== "main" && (
            <IconBtn label="Delete" click={() => remove(f)}>
              <Trash2 />
            </IconBtn>
          )}
          <span className="grow" />
          {btn("Cancel", close)}
          <button className="primary" disabled={saving}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </form>
    );
  }

  function modalBody() {
    switch (modal) {
      case "Edit":
        return editor();
      case "Class details":
        return (
          <>
            <h2>{title(form)}</h2>
            <p>
              {nice(form.on, true)} · {clock(form.time)} – {clock(form.end)}
            </p>
            <p>
              {form.room || subject(form)?.room} {subject(form)?.teacher}
            </p>
            <p>{form.body}</p>
            {enabled("Attendance") &&
              occurs(form, form.on) &&
              markButtons(form, form.on)}
            <div className="actions">
              {btn(
                "Open subject",
                () => {
                  if (!combined && form.w !== w.id) setSpace(form.w);
                  go("Subjects", "All", form.sub);
                },
                <BookOpen />,
              )}
              {btn(
                "Edit class",
                () => edit("Class", form),
                <PenLine />,
                "primary",
              )}
            </div>
          </>
        );
      case "Quick add":
        return quick();
      case "Widgets":
        return showWidgets.map((x) => (
          <div className="row" key={x.name}>
            {symbol(x.name)}
            <b className="grow">{labels[x.name] || x.name}</b>
            <Switch
              title={x.name}
              value={x.show}
              onClick={() =>
                setLayout(
                  layout.map((a) =>
                    a.name === x.name ? { ...a, show: !a.show } : a,
                  ),
                )
              }
            />
          </div>
        ));
      case "Search":
        return (
          <>
            <input
              autoFocus
              type="search"
              placeholder="Find subjects, tasks, notes and more…"
              value={query}
              onChange={(e) => Q(e.target.value)}
            />
            {records
              .filter(
                (x) =>
                  units.includes(x.kind) &&
                  [title(x), x.body, x.tags, x.code]
                    .join(" ")
                    .toLowerCase()
                    .includes(query.toLowerCase()),
              )
              .slice(0, 40)
              .map((x) => (
                <button key={x.id} className="row" onClick={() => show(x)}>
                  {symbol(x.kind)}
                  <div className="grow">
                    <b>{title(x)}</b>
                    <small>
                      {x.kind} · {spaceName(x)}
                    </small>
                  </div>
                </button>
              ))}
          </>
        );
      case "Reminders":
        return (
          <>
            {btn(
              "Reminder settings",
              () => popup("Edit", { ...prefs, reminders: true }),
              <Settings />,
              "link",
            )}
            <p>Next seven days across all workspaces</p>
            {alerts.map((a) => (
              <div key={a.id} className="row">
                {symbol(a.r.kind)}
                <button className="grow" onClick={() => show(a.r)}>
                  <b>{a.text}</b>
                  <small>
                    {a.when} · {spaceName(a.r)}
                  </small>
                </button>
                {a.trigger <= +now &&
                  !a.r.sample &&
                  btn(
                    "Snooze 10m",
                    () => {
                      localStorage.setItem(
                        "notice" + owner + a.id,
                        String(Date.now() + 600000),
                      );
                      tell("Snoozed for 10 minutes");
                    },
                    null,
                    "link",
                  )}
              </div>
            ))}
            {!alerts.length && empty("No upcoming reminders.")}
          </>
        );
      case "Workspaces":
        return (
          <div className="quick">
            {work.map((u) => (
              <button key={u.id} onClick={() => choose(u.id)}>
                <GraduationCap style={{ color: u.color }} />
                {u.title}
                <small>{u.org}</small>
              </button>
            ))}
            {prefs.combined &&
              btn("Combined overview", () => choose("all"), <Layers3 />)}
            {btn("New workspace", () => edit("Workspace"), <Plus />)}
          </div>
        );
    }
  }
  const name =
    modal === "Edit"
      ? form.kind === "config"
        ? form.reminders
          ? "Reminder settings"
          : "Your profile"
        : (data[form.id] ? "Edit " : "New ") + form.kind.toLowerCase()
      : modal === "Workspaces"
        ? "Where are we going today?"
        : modal;
  const navBtn = (s: string) => (
    <button
      key={s}
      title={s}
      className={"navitem " + cls("active", page === s)}
      onClick={() => go(s)}
    >
      {symbol(s)}
      <span>{s}</span>
      {s === "Planner" && due.filter((x) => !x.done).length > 0 && (
        <em>{due.filter((x) => !x.done).length}</em>
      )}
    </button>
  );
  return (
    <div
      className={[
        "app",
        cls("light", prefs.theme === "Light"),
        cls("mini", mini),
        cls("open", nav),
      ].join(" ")}
      style={{ "--accent": prefs.accent } as React.CSSProperties}
    >
      {nav && (
        <button
          className="shade"
          aria-label="Close sidebar"
          onClick={() => setNav(false)}
        />
      )}
      <aside>
        <div className="brand">
          <img src="/favicon.svg" alt="" />
          <span>StudentOS</span>
        </div>
        <button
          className="workspace"
          title="Workspace settings"
          onClick={() =>
            prefs.multiple ? popup("Workspaces") : edit("Workspace", w)
          }
        >
          <span className="tile" style={{ color: w.color }}>
            {combined ? <Layers3 /> : <GraduationCap />}
          </span>
          <div className="grow">
            <b>{combined ? "All workspaces" : w.title}</b>
            <small>
              {combined
                ? work.length + " workspaces"
                : [w.org, w.term].filter(Boolean).join(" · ") || "Workspace"}
            </small>
          </div>
          <ChevronsUpDown size={16} />
        </button>
        <nav>
          <h4>Workspace</h4>
          {sections.slice(0, 3).map(navBtn)}
          <h4>Academics</h4>
          {features.slice(0, 6).filter(enabled).map(navBtn)}
          {navBtn("Insights")}
          {features.slice(6).some(enabled) && <h4>Tools</h4>}
          {features.slice(6).filter(enabled).map(navBtn)}
        </nav>
        <div className="foot">
          {sample &&
            btn("Sample data", resetSample, <Sparkles size={16} />, "sample")}
          {navBtn("Settings")}
          <button className="account" onClick={() => go("Settings")}>
            <span className="avatar">
              {prefs.name
                .split(" ")
                .map((n: string) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)}
            </span>
            <div className="grow">
              <b>{prefs.name}</b>
              <small>
                {offline ? (
                  <CloudOff size={14} />
                ) : owner === "guest" ? (
                  <UserRound size={14} />
                ) : (
                  <CloudCheck size={14} />
                )}
                {status}
              </small>
            </div>
            <Ellipsis size={18} />
          </button>
        </div>
      </aside>
      <main>
        <header>
          <IconBtn
            label="Toggle sidebar"
            click={() => {
              if (small) setNav(!nav);
              else {
                localStorage.setItem("mini", mini ? "0" : "1");
                setMini(!mini);
              }
            }}
          >
            {small ? <Menu /> : <PanelLeft />}
          </IconBtn>
          <span className="separator" />
          <h3>{page}</h3>
          {sample && (
            <button className="mobileSample" onClick={resetSample}>
              Sample
            </button>
          )}
          <span className="grow" />
          <button
            aria-label="Search"
            className="search"
            onClick={() => popup("Search")}
          >
            <Search size={17} />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>
          <IconBtn
            label="Toggle theme"
            click={() =>
              setPref({ theme: prefs.theme === "Dark" ? "Light" : "Dark" })
            }
          >
            {prefs.theme === "Dark" ? <Sun /> : <Moon />}
          </IconBtn>
          <button
            className="ico bell"
            aria-label="Reminders"
            onClick={() => popup("Reminders")}
          >
            <Bell />
            {alerts.some((a) => a.trigger < +now) && <i />}
          </button>
          <span className="separator" />
          <button
            className="primary"
            onClick={() => popup("Quick add")}
            aria-label="Quick add"
          >
            <Plus size={18} />
            <span>Quick add</span>
          </button>
        </header>
        <div className="body">
          {page === "Today" ? (
            <div className="dashTitle">
              <h2>Overview</h2>
              <span className="grow" />
              {btn(
                editing ? "Finish editing" : "Edit dashboard",
                () => E(!editing),
                editing ? <Check /> : <SlidersHorizontal />,
                "editBtn",
              )}
            </div>
          ) : page === "Insights" ? null : (
            <div className="heading">
              <h2>{page === "Simulator" ? "Academic simulator" : page}</h2>
              {creating &&
                !detail &&
                btn(
                  "Add " + creating.toLowerCase(),
                  () => edit(creating),
                  <Plus />,
                  "primary",
                )}
            </div>
          )}
          {content()}
        </div>
      </main>
      <div className="bottom">
        {["Today", "Planner", "Subjects", "Goals"].filter(enabled).map(navBtn)}
        <button onClick={() => setNav(true)}>
          <Menu />
          <span>More</span>
        </button>
      </div>
      <dialog
        ref={dialog}
        onCancel={close}
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <div className="inside">
          <div className="dialoghead">
            <h3 className="grow">{name}</h3>
            <IconBtn label="Close" click={close}>
              <X />
            </IconBtn>
          </div>
          {modal && modalBody()}
        </div>
      </dialog>
      {toast && (
        <div role="status" className="toast">
          {toast}
        </div>
      )}
    </div>
  );
}
