import { test } from "node:test";
import assert from "node:assert/strict";
import {
  attendance,
  forecast,
  conflicts,
  occurs,
  merge,
  day,
  dateOf,
  diff,
} from "../app/model.ts";
test("attendance min/max", () => {
  assert.equal(attendance(30, 40, 75).safe, 0);
  assert.equal(attendance(34, 40, 75).safe, 5);
  assert.equal(attendance(28, 40, 75).need, 8);
  for (let n = 1; n <= 200; n++)
    for (let yes = 0; yes <= n; yes++)
      for (let target of [50, 65, 75, 80, 90, 99]) {
        const { need, safe } = attendance(yes, n, target);
        if (need) {
          assert((yes + need) * 100 >= (n + need) * target);
          assert((yes + need - 1) * 100 < (n + need - 1) * target);
        } else {
          assert(yes * 100 >= (n + safe) * target);
          assert(yes * 100 < (n + safe + 1) * target);
        }
      }
});
test("credit weighting, replacement attempts and target projection", () => {
  const courses = [
    { credits: 4, grade: 8, replace: true, old: 2 },
    { credits: 2, grade: 9 },
  ];
  const f = forecast(60, 10, courses, 8);
  assert.equal(f.sgpa, 50 / 6);
  assert.equal(f.cgpa, 102 / 12);
  assert.equal(f.required, 44 / 6);
  assert.deepEqual(courses[0], { credits: 4, grade: 8, replace: true, old: 2 });
});
test("weekly timetable boundaries and exam overlap", () => {
  const c = {
    date: "2026-12-23",
    repeat: "Weekly",
    until: "2027-02-01",
    weekdays: [3],
    time: "09:00",
    end: "10:00",
  };
  assert(occurs(c, "2026-12-30"));
  assert(!occurs(c, "2026-12-16"));
  assert(!occurs(c, "2027-03-03"));
  assert(conflicts(c, { date: "2026-12-30", time: "08:30", end: "09:01" }));
  assert(!conflicts(c, { date: "2026-12-30", time: "08:30", end: "09:00" }));
  assert.equal(day(dateOf("2026-12-31"), 1), "2027-01-01");
  assert.equal(diff("2027-01-01", "2026-12-31"), 1);
});
test("offline reconciliation preserves unrelated edits and tombstones", () => {
  const a = { id: "a", stamp: 5 },
    b = { id: "b", stamp: 6 },
    c = { id: "c", stamp: 3, deleted: true };
  assert.deepEqual(
    merge({ a, c }, [{ id: "a", stamp: 4 }, b, { id: "c", stamp: 1 }]),
    { a, b, c },
  );
});

import { demo } from "../app/model.ts";
import {
  rollover,
  allKinds,
  stats,
  inTerm,
  activeRows,
  nextTerm,
  validateTerm,
  grade,
} from "../app/semesters.ts";
function fixture() {
  const db = demo();
  db.privateTask = {
    id: "privateTask",
    kind: "Task",
    w: "personal",
    title: "Personal",
  };
  db.other = { id: "other", kind: "Subject", w: "bba", title: "Marketing" };
  db.past = {
    id: "past",
    w: "main",
    kind: "Semester",
    manual: true,
    title: "Semester V",
    sgpa: 7,
    cgpa: 6.4,
  };
  db.log = { id: "log", kind: "Mark", w: "main", sub: "s0", state: "Present" };
  db.cancelled = {
    id: "cancelled",
    kind: "Mark",
    w: "main",
    sub: "s0",
    state: "Cancelled",
  };
  db.s0.body = "Lecture notes";
  db.r1.fileId = "attached-123456";
  return db;
}
function closeTerm(db, opts = {}) {
  const settings = {
    title: "Semester VI",
    next: "Semester VII",
    sgpa: "",
    cgpa: "",
    keep: allKinds,
    tasks: [],
    retakes: [],
    ...opts,
  };
  let i = 0;
  const writes = rollover(
    db.main,
    Object.values(db),
    settings,
    "wrap",
    "2026-12-23",
    () => "new" + ++i,
  );
  return { ...db, ...Object.fromEntries(writes.map((r) => [r.id, r])) };
}
test("selective archiving protects personal records, other degrees and history", () => {
  const db = fixture(),
    out = closeTerm(db, { keep: ["Exam", "Mark"] });
  assert.equal(out.other, db.other);
  assert.equal(out.privateTask, db.privateTask);
  assert.equal(out.g1, db.g1);
  assert.equal(out.past, db.past);
  assert.equal(out.main.term, "Semester VII");
  assert.equal(out.wrap.cgpa, "");
  assert.equal(out.e0.archive, "wrap");
  assert.equal(out.r1.deleted, true);
  assert.equal(out.r1.purgeFile, db.r1.fileId);
  assert.equal(out.s0.body, undefined);
  assert.equal(db.s0.body, "Lecture notes");
  assert.equal(out.s0.grade, 8);
  assert.equal(out.c0.deleted, true);
  assert.equal(inTerm(Object.values(out), "main").length, 0);
  assert(
    !activeRows(Object.values(out)).some(
      (r) => r.kind === "Exam" || r.kind === "Class" || r.kind === "Semester",
    ),
  );
});
test("preserved report excludes cancelled classes and retains linked notes", () => {
  const out = closeTerm(fixture());
  const rows = Object.values(out).filter((r) => r.archive === "wrap");
  const report = stats(rows);
  assert.equal(report.yes, 112);
  assert.equal(report.total, 136);
  assert.equal(report.sgpa, 7.75);
  assert.equal(report.subjects[0].materials[0].fileId, "attached-123456");
  assert.equal(report.subjects[0].s.body, "Lecture notes");
  assert.equal(report.tasks.length, 4);
  assert.equal(report.completed, 1);
  assert.equal(report.exams.length, 3);
  assert.equal(report.credits, 16);
  assert.equal(
    stats([...rows, { kind: "Subject", title: "Other", credits: 4, grade: "" }])
      .sgpa,
    null,
  );
  assert.equal(grade(0), "0.00");
});
test("new attempts and inbox copies use fresh IDs and no prior dates", () => {
  const db = fixture();
  const out = closeTerm(db, {
    tasks: ["t0", "t3"],
    retakes: ["s0"],
    cgpa: "6.60",
    credits: "108",
    useResult: true,
  });
  const rows = inTerm(Object.values(out), "main");
  assert.equal(rows.length, 2);
  const s = rows.find((r) => r.kind === "Subject"),
    t = rows.find((r) => r.kind === "Task");
  assert.equal(s.previousSubject, "s0");
  assert.equal(s.grade, "");
  assert.equal(s.yes, 0);
  assert.equal(t.date, "");
  assert.equal(t.sub, s.id);
  assert.equal(out.t0.archive, "wrap");
  assert.equal(out.main.points, 6.6);
  assert.equal(out.main.credits, 108);
  assert.equal(db.main.term, "Semester VI");
});
test("term labels and duplicate checks stay within a workspace", () => {
  assert.equal(nextTerm("Semester VI"), "Semester VII");
  assert.equal(nextTerm("Trimester 3"), "Trimester 4");
  assert(validateTerm("  semester  V ", [fixture().past], "", "Semester VI"));
  assert.equal(
    validateTerm("Semester V", [fixture().past], "past", "Semester VI"),
    "",
  );
  assert(validateTerm("Semester VI", [], "", "semester vi"));
});
