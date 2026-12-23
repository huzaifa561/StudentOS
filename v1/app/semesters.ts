import type { Item } from "./model";
export const categories = [
  ["Exam", "Exams and marks"],
  ["Mark", "Attendance records"],
  ["Material", "Library and notes"],
  ["Task", "Tasks and assignments"],
  ["Class", "Timetable"],
  ["Session", "Study sessions"],
] as const;
export const allKinds = categories.map((x) => String(x[0]));
export function activeRows(rows: Item[]) {
  return rows.filter((r) => !r.deleted && !r.archive && r.kind !== "Semester");
}
export const has = (v: any) =>
  v !== null && v !== undefined && v !== "" && Number.isFinite(+v);
export const grade = (v: any) => (has(v) ? (+v).toFixed(2) : "—");
export const pct = (y: number, n: number) =>
  n ? +((100 * y) / n).toFixed(1) + "%" : "—";
export const minutes = (v: number) =>
  v >= 60 ? Math.floor(v / 60) + "h " + (v % 60) + "m" : v + "m";
export const normal = (s: string) =>
  s.trim().toLowerCase().replace(/\s+/g, " ");
export function nextTerm(title: string) {
  const romans = [
    "",
    "I",
    "II",
    "III",
    "IV",
    "V",
    "VI",
    "VII",
    "VIII",
    "IX",
    "X",
    "XI",
    "XII",
  ];
  return title
    .trim()
    .replace(/(?:\d+|\b[ivx]+)$/i, (v) =>
      /^\d+$/.test(v)
        ? String(+v + 1)
        : romans[romans.indexOf(v.toUpperCase()) + 1] || v,
    );
}
export function inTerm(rows: Item[], workspace: string) {
  return activeRows(rows).filter(
    (r) =>
      r.w === workspace && (r.kind === "Subject" || allKinds.includes(r.kind)),
  );
}
export function stats(rows: Item[]) {
  const pick = (k: string) => rows.filter((r) => r.kind === k);
  const exams = pick("Exam"),
    tasks = pick("Task"),
    sessions = pick("Session"),
    materials = pick("Material"),
    logs = pick("Mark");
  const subjects = pick("Subject")
    .map((s) => {
      const linked = (list: Item[]) => list.filter((r) => r.sub === s.id);
      const marks = linked(logs).filter((r) => r.state !== "Cancelled");
      const yes =
          Number(s.yes || 0) +
          marks.filter((r) => r.state === "Present").length,
        total = Number(s.total || 0) + marks.length;
      return {
        s,
        yes,
        total,
        exams: linked(exams),
        tasks: linked(tasks),
        materials: linked(materials),
        minutes: linked(sessions).reduce(
          (v, r) => v + Number(r.minutes || 0),
          0,
        ),
        marks: linked(logs),
        classes: linked(pick("Class")),
      };
    })
    .sort((a, b) => a.s.title.localeCompare(b.s.title));
  const sum = (f: (s: (typeof subjects)[number]) => number) =>
    subjects.reduce((n, r) => n + f(r), 0);
  const credits = sum((x) => +x.s.credits || 0),
    yes = sum((x) => x.yes),
    total = sum((x) => x.total);
  const graded = subjects.filter((x) => has(x.s.grade)).length;
  const sgpa =
    credits && graded === subjects.length
      ? sum((x) => x.s.grade * x.s.credits) / credits
      : null;
  return {
    subjects,
    yes,
    total,
    credits,
    sgpa,
    graded,
    exams,
    tasks,
    materials,
    completed: tasks.filter((x) => x.done).length,
    minutes: sessions.reduce((n, x) => n + Number(x.minutes || 0), 0),
  };
}
export function validateTerm(
  title: string,
  history: Item[],
  skip: string,
  other: string,
) {
  if (!title.trim()) return "Enter a semester name.";
  if (normal(title) === normal(other))
    return "Choose different names for each semester.";
  if (history.some((h) => h.id !== skip && normal(h.title) === normal(title)))
    return "This semester already exists in this workspace.";
  return "";
}
export type EndChoice = {
  title: string;
  next: string;
  sgpa: string;
  cgpa: string;
  keep: string[];
  tasks: string[];
  retakes: string[];
  useResult: boolean;
  credits: string;
};
export function rollover(
  w: Item,
  rows: Item[],
  choice: EndChoice,
  id: string,
  date: string,
  newId: () => string,
) {
  const batch: Item[] = [],
    detail = inTerm(rows, w.id);
  const keep = (kind: string) => choice.keep.includes(kind);
  const summary: Item = {
    kind: "Semester",
    id,
    w: w.id,
    title: choice.title.trim(),
    sgpa: choice.sgpa,
    cgpa: choice.cgpa,
    ended: date,
    scale: w.scale,
    keep: choice.keep,
    org: w.org,
    degree: w.title,
    previous: w.points,
    priorCredits: w.credits,
    manual: false,
    example: detail.some((r) => r.sample),
  };
  const next: Item = { ...w, term: choice.next.trim(), latestTerm: id };
  if (choice.useResult && has(choice.cgpa) && +choice.credits > 0) {
    next.points = +choice.cgpa;
    next.credits = +choice.credits;
    delete next.exampleGrades;
  }
  const repeats = new Map<string, string>();
  for (const s of detail.filter(
    (x) => x.kind === "Subject" && choice.retakes.includes(x.id),
  )) {
    const sid = newId();
    repeats.set(s.id, sid);
    batch.push({
      kind: "Subject",
      id: sid,
      w: w.id,
      title: s.title,
      color: s.color,
      code: s.code,
      term: next.term,
      credits: s.credits,
      yes: 0,
      total: 0,
      grade: "",
      previousSubject: s.id,
      previousSemester: summary.title,
    });
  }
  for (const r of detail) {
    if (r.kind === "Task" && !r.done && choice.tasks.includes(r.id)) {
      const copy: Item = {
        ...r,
        id: newId(),
        sub: repeats.get(r.sub) || "",
        date: "",
        time: "",
        repeat: "Never",
        done: false,
      };
      delete copy.nextId;
      delete copy.source;
      delete copy.sample;
      batch.push(copy);
    }
    if (r.kind === "Subject" || keep(r.kind)) {
      const entry: Item = { ...r, archive: id };
      if (r.kind === "Subject") {
        if (!keep("Material")) delete entry.body;
        if (!keep("Mark")) {
          entry.yes = 0;
          entry.total = 0;
        }
        if (!keep("Class")) delete entry.room;
      }
      batch.push(entry);
    } else
      batch.push({
        id: r.id,
        kind: r.kind,
        deleted: true,
        ...(r.fileId ? { purgeFile: r.fileId } : {}),
      });
  }
  return [summary, next, ...batch];
}
