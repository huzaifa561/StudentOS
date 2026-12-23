export type Item = { id: string; kind: string; [key: string]: any };
export type Data = Record<string, Item>;
export const uid = () => crypto.randomUUID();
export function day(d = new Date(), offset = 0) {
  let t = new Date(d);
  t.setDate(t.getDate() + offset);
  return [
    t.getFullYear(),
    String(t.getMonth() + 1).padStart(2, "0"),
    String(t.getDate()).padStart(2, "0"),
  ].join("-");
}
export const dateOf = (s: string) => new Date(s + "T12:00:00");
export function nice(s: string, long = false) {
  return s
    ? dateOf(s).toLocaleDateString("en-US", {
        month: long ? "long" : "short",
        day: "numeric",
        ...(long ? { weekday: "long", year: "numeric" } : {}),
      })
    : "No date";
}
export function clock(s: string) {
  if (!s) return "";
  let [h, m] = s.split(":");
  return (+h % 12 || 12) + ":" + m + (+h < 12 ? " AM" : " PM");
}
export const days = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
export const colors = [
  "#7397ff",
  "#b298ff",
  "#47c7ae",
  "#f6ab69",
  "#ed83a8",
  "#62c8f4",
];
export const diff = (s: string, d: string) =>
  Math.round((+dateOf(s) - +dateOf(d)) / 86400000);
export function attendance(yes: number, total: number, target: number) {
  const pct = total ? (100 * yes) / total : 0;
  const need = Math.max(
    0,
    Math.ceil((target * total - 100 * yes) / (100 - target)),
  );
  const safe = Math.max(0, Math.floor((100 * yes) / target - total));
  return {
    pct,
    need,
    safe,
    advice: !total
      ? "No classes yet"
      : need
        ? "Attend next " + need
        : safe
          ? "Can miss " + safe
          : "At the limit",
  };
}
export function forecast(
  points: number,
  credits: number,
  terms: Item[],
  target: number,
) {
  let add = 0,
    load = 0,
    removed = 0,
    old = 0;
  for (const x of terms) {
    const n = +x.credits;
    add += n * +x.grade;
    load += n;
    if (x.replace) {
      removed += n;
      old += n * +x.old;
    }
  }
  return {
    sgpa: load ? add / load : 0,
    cgpa: (points - old + add) / (credits - removed + load || 1),
    required: load
      ? (target * (credits - removed + load) - points + old) / load
      : 0,
    removed,
  };
}
export function occurs(c: Item, d: string) {
  return c.repeat === "Weekly"
    ? (!c.date || d >= c.date) &&
        (!c.until || d <= c.until) &&
        c.weekdays.includes(dateOf(d).getDay())
    : c.date === d;
}
export function conflicts(a: Item, b: Item) {
  if (
    !a.time ||
    !b.time ||
    a.time >= (b.end || b.time + "!") ||
    b.time >= (a.end || a.time + "!")
  )
    return false;
  if (a.repeat !== "Weekly") return occurs(b, a.date);
  if (b.repeat !== "Weekly") return occurs(a, b.date);
  const start = dateOf(a.date > b.date ? a.date : b.date);
  return days.some(
    (_, i) => occurs(a, day(start, i)) && occurs(b, day(start, i)),
  );
}
export const widgets = [
  "Schedule",
  "Tasks",
  "Attendance",
  "Upcoming exams",
  "Goals",
  "Calendar",
  "Recent materials",
  "Quick actions",
  "Upcoming classes",
  "Performance",
  "Quick notes",
  "Focus",
];
export const defaultLayout = () =>
  widgets.map((name, i) => ({
    name,
    size: [7, 5, 7, 5, 7, 5][i] || 6,
    show: i < 4,
    count: 5,
  }));
export const features = [
  "Subjects",
  "Timetable",
  "Attendance",
  "Library",
  "Exams",
  "Simulator",
  "Brain Dump",
  "Focus",
];
export const initial = {
  id: "preferences",
  kind: "config",
  name: "Ari",
  multiple: false,
  combined: false,
  accent: "#547bfa",
  theme: "Dark",
  lead: 15,
  taskLead: 30,
  examLead: 1440,
  goalLead: 1440,
  quietFrom: "23:00",
  quietTo: "07:00",
  quiet: false,
};
export const base = (id: string, title: string, org = "", term = ""): Item => ({
  id,
  kind: "Workspace",
  title,
  org,
  term,
  disabled: ["Brain Dump", "Focus"],
  color: colors[0],
  target: 75,
  scale: 10,
  points: 0,
  credits: 0,
});
export function demo(): Data {
  const now = new Date(),
    at = (n = 0) => day(now, n),
    w = "main";
  const rows: Item[] = [
    { ...initial },
    {
      ...base(w, "Liberal Arts", "Westbridge", "Semester VI"),
      points: 7.1,
      credits: 90,
      exampleGrades: true,
    },
  ];
  const subjects = [
    "Analytic Philosophy",
    "Positive Psychology",
    "Existentialism",
    "Social History",
  ];
  subjects.forEach((title, i) => {
    rows.push({
      id: "s" + i,
      kind: "Subject",
      w,
      title,
      color: colors[i],
      room: ["Room 204", "Psychology Lab", "Room 108", "Room 202"][i],
      credits: 4,
      yes: [34, 28, 18, 31][i],
      total: [40, 36, 25, 34][i],
      grade: [8, 7, 7, 9][i],
      term: "Semester VI",
    });
    if (i < 3)
      rows.push({
        id: "c" + i,
        kind: "Class",
        w,
        sub: "s" + i,
        date: at(),
        repeat: "Weekly",
        weekdays: [
          now.getDay(),
          (now.getDay() + 2) % 7,
          (now.getDay() + 5) % 7,
        ],
        time: ["08:55", "10:45", "14:00"][i],
        end: ["09:45", "11:35", "14:50"][i],
        until: at(75),
      });
  });
  [
    "Finish Wittgenstein assignment",
    "Revise PERMA model",
    "Read Sartre on freedom",
    "Submit seminar outline",
  ].forEach((title, i) =>
    rows.push({
      id: "t" + i,
      kind: "Task",
      w,
      sub: "s" + i,
      title,
      date: at(),
      priority: ["High", "Medium", "Low", "Medium"][i],
      time: ["17:00", "19:30", "21:00", "12:00"][i],
      done: i === 3,
      items: [],
      type: i === 0 ? "Assignment" : "Task",
    }),
  );
  ["Philosophy midterm", "Psychology practical", "History sessional"].forEach(
    (title, i) =>
      rows.push({
        id: "e" + i,
        kind: "Exam",
        w,
        sub: "s" + [0, 1, 3][i],
        title,
        date: at([4, 8, 12][i]),
        time: "09:30",
        end: "11:30",
        room: "Hall " + (i + 1),
      }),
  );
  rows.push(
    {
      id: "g1",
      kind: "Goal",
      w,
      title: "Finish the reading list",
      date: at(21),
      items: [
        { text: "Moore", done: true },
        { text: "Russell" },
        { text: "Wittgenstein" },
      ],
    },
    {
      id: "r1",
      kind: "Material",
      w,
      sub: "s0",
      title: "Picture theory",
      body: "A proposition pictures a possible state of affairs.",
      type: "Note",
      date: at(),
    },
  );
  return Object.fromEntries(
    rows.map((x, i) => [x.id, { ...x, sample: i > 1, stamp: i + 1 }]),
  );
}
export function merge(local: Data, remote: Item[]) {
  const next = { ...local };
  for (const r of remote)
    if (!next[r.id] || next[r.id].stamp < r.stamp) next[r.id] = r;
  return next;
}
